"use client";

import { Button } from "@/components/ui/button";
import { normalizeApiBaseUrl } from "@/api/httpClient";
import { useState } from "react";
import { formatUILabel } from "@/utils/titleCase";
import { formatUiStatusLabel, normalizeStatusKey } from "@/utils/statusLabel";
import { formatEmployeeStatusLabel, normalizeEmployeeStatusKey } from "@/utils/userStatus";

const LOCAL_BACKEND_FALLBACK = "http://localhost:8080";

function resolveProfileAssetBaseUrl(): string {
  // Browser requests must use the Next.js BFF so authenticated image downloads
  // receive the session cookies. Server rendering uses the configured backend.
  if (typeof window !== "undefined") return window.location.origin;
  return normalizeApiBaseUrl(process.env.API_BASE_URL ?? LOCAL_BACKEND_FALLBACK);
}

export function resolveProfilePhotoSrc(profile: Record<string, unknown> | null | undefined): string | null {
  if (!profile) return null;
  const raw = String(
    profile.profile_photo_url ??
      profile.profilePhotoUrl ??
      profile.profile_pic_url ??
      profile.profilePicUrl ??
      profile.photo_url ??
      profile.photoUrl ??
      profile.avatar_url ??
      profile.avatarUrl ??
      profile.image_url ??
      profile.imageUrl ??
      profile.profile_photo ??
      profile.profilePhoto ??
      ""
  ).trim();
  if (!raw) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) {
    return raw;
  }
  const base = resolveProfileAssetBaseUrl();
  // Stored photo references appear in several historic shapes:
  //   local://uploads/<name>, local://uploads/profile_photos/<name>,
  //   uploads/profile_photos/<name>, /uploads/<name>, or a bare <name>.
  // The photo endpoint keys on the trailing filename, so collapse any of these
  // to their basename before building the URL.
  const withoutScheme = raw.startsWith("local://") ? raw.slice("local://".length) : raw;
  const looksLikeStoredUpload =
    raw.startsWith("local://") || /^\/?uploads\//.test(withoutScheme);
  if (looksLikeStoredUpload) {
    const filename = withoutScheme.split("/").filter(Boolean).pop() ?? "";
    if (!filename) return null;
    return `${base}/api/v1/profile/photo/${encodeURIComponent(filename)}`;
  }
  return raw.startsWith("/") ? `${base}${raw}` : `${base}/${raw}`;
}

/** Flat, muted avatar fills: enough to tell people apart, quiet in a long table. White initials clear 4.5:1 on each. */
const AVATAR_COLORS = ["#41608f", "#23716b", "#4a7050", "#85601f", "#96513f", "#87486a", "#635698", "#51677c"] as const;

/** First letter of first name + first letter of last name (e.g. "Sanketh" → "S"). */
export function avatarInitials(displayName: string): string {
  const parts = String(displayName ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = (parts[0].charAt(0) || "").toUpperCase();
  const last = parts.length > 1 ? (parts[parts.length - 1].charAt(0) || "").toUpperCase() : "";
  return first + last || "?";
}

function hashAvatarSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** The same person always gets the same colour. Pass empId/email as `seedExtra` so similarly named people still differ. */
export function avatarColorStyle(displayName: string, seedExtra = ""): { backgroundColor: string } {
  const seed = `${String(displayName ?? "").trim().toLowerCase()}|${String(seedExtra ?? "").trim().toLowerCase()}`;
  return { backgroundColor: AVATAR_COLORS[hashAvatarSeed(seed || "employee") % AVATAR_COLORS.length] };
}

export function readProfileField(
  profile: Record<string, unknown> | null | undefined,
  snakeKey: string,
  camelKey?: string
): string {
  if (!profile) return "";
  const camel = camelKey ?? snakeKey.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
  const value = profile[snakeKey] ?? profile[camel];
  if (value === null || value === undefined || value === "") return "";
  return String(value).trim();
}

function formatSkillRatingEntry(item: unknown): string {
  if (item && typeof item === "object") {
    const rec = item as Record<string, unknown>;
    const skill = String(rec.skill ?? rec.name ?? "").trim();
    if (!skill) return "";
    const selfRating = rec.self_rating ?? rec.selfRating ?? rec.rating ?? rec.level;
    const webknotRating = rec.webknot_rating ?? rec.webknotRating;
    if (webknotRating !== undefined && webknotRating !== null && String(webknotRating).trim() !== "") {
      return `${skill} (Self: ${selfRating}/5, WK: ${webknotRating}/5)`;
    }
    if (selfRating !== undefined && String(selfRating).trim() !== "") {
      return `${skill} (Self: ${selfRating}/5)`;
    }
    return skill;
  }
  return String(item ?? "").trim();
}

export function formatSecondarySkillsForProfile(profile: Record<string, unknown> | null | undefined): string {
  if (!profile) return "—";
  const raw =
    profile.secondary_skills ?? profile.secondarySkills ?? profile.secondary_skill;
  if (Array.isArray(raw)) {
    const parts = raw.map(formatSkillRatingEntry).filter(Boolean);
    return parts.length ? parts.join(", ") : "—";
  }
  const single = String(raw ?? "").trim();
  return single || "—";
}

async function downloadImage(src: string, filename: string) {
  const response = await fetch(src, { credentials: "include" });
  if (!response.ok) throw new Error("Unable to download profile image");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function UserAvatar({
  profile,
  fallbackName,
  size = "sm",
  className = "",
}: {
  profile: Record<string, unknown> | null | undefined;
  fallbackName?: string | null;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const src = resolveProfilePhotoSrc(profile);
  const displayName = String(profile?.name ?? fallbackName ?? "User").trim();
  const showFallback = !src || imageFailed;
  const gradientSeed = String(
    profile?.emp_id ??
      profile?.empId ??
      profile?.email ??
      profile?.work_email ??
      profile?.workEmail ??
      ""
  ).trim();
  const sizeClass =
    size === "xs" ? "h-6 w-6" : size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const textClass =
    size === "xs" ? "text-2xs" : size === "sm" ? "text-xs" : "text-sm";

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center overflow-hidden rounded-full ${showFallback ? "" : "bg-wt-surface-2"} ${className}`.trim()}
      style={showFallback ? avatarColorStyle(displayName, gradientSeed) : undefined}
      aria-hidden
    >
      {src && !imageFailed ? (
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className={`${textClass} font-semibold text-white`}>
          {avatarInitials(displayName)}
        </span>
      )}
    </div>
  );
}

export function ProfilePhotoAvatar({
  profile,
  fallbackName,
}: {
  profile: Record<string, unknown> | null | undefined;
  fallbackName?: string | null;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const src = resolveProfilePhotoSrc(profile);
  const displayName = String(profile?.name ?? fallbackName ?? "User").trim();
  const showFallback = !src || imageFailed;
  const gradientSeed = String(
    profile?.emp_id ??
      profile?.empId ??
      profile?.email ??
      profile?.work_email ??
      profile?.workEmail ??
      ""
  ).trim();

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`h-20 w-20 shrink-0 overflow-hidden rounded-full ${showFallback ? "" : "bg-wt-surface-2"} flex items-center justify-center`}
        style={showFallback ? avatarColorStyle(displayName, gradientSeed) : undefined}
        aria-hidden={!src || imageFailed}
      >
        {src && !imageFailed ? (
          <img
            src={src}
            alt={`${displayName} profile photo`}
            className="h-full w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="text-2xl font-semibold text-white">{avatarInitials(displayName)}</span>
        )}
      </div>

      {src && !imageFailed ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void downloadImage(src, `${displayName.replace(/\s+/g, "_")}.jpg`)}
        >
          Download
        </Button>
      ) : null}
    </div>
  );
}

function formatProfileFieldValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || "—";
  }
  if (Array.isArray(value)) {
    const parts = value.map((item) => String(item ?? "").trim()).filter(Boolean);
    return parts.length ? parts.join(", ") : "—";
  }
  return String(value);
}

export function ProfileField({
  label,
  value,
  fullWidth = false,
  link = false,
}: {
  label: string;
  value: unknown;
  fullWidth?: boolean;
  link?: boolean;
}) {
  const labelKey = formatUILabel(label).toLowerCase();
  let formatted = formatProfileFieldValue(value);
  if (labelKey === "status" && formatted !== "—") {
    formatted = normalizeEmployeeStatusKey(formatted)
      ? formatEmployeeStatusLabel(formatted)
      : formatUiStatusLabel(normalizeStatusKey(formatted) || formatted);
  }
  const href = link && formatted !== "—" ? formatted : null;
  const spanClass = fullWidth ? "sm:col-span-2" : "";

  return (
    <div className={`flex items-baseline gap-x-4 gap-y-1 text-sm ${fullWidth ? "w-full" : ""} ${spanClass}`}>
      <dt className="w-40 shrink-0 text-wt-text-muted">{formatUILabel(label)}</dt>
      <dd className="min-w-0 flex-1 font-medium text-wt-text break-words">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-wt-brand hover:underline"
          >
            {formatted}
          </a>
        ) : (
          formatted
        )}
      </dd>
    </div>
  );
}
