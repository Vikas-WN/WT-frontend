"use client";

import { Hash, Lock } from "lucide-react";
import { endpoints } from "@/api/endpoints";
import { FaceCircle } from "@/components/dashboard/ui/person/FaceCircle";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  channel?: boolean;
  isPrivate?: boolean;
  size?: "sm" | "md";
  /** When given (with `hasPhoto`), the person's profile photo is shown instead of their initials. */
  userId?: number | null;
  hasPhoto?: boolean;
}

/** A person's profile photo, or their initials in a colour that is always theirs, or a # / lock for a channel. */
export function ChatAvatar({ name, channel, isPrivate, size = "md", userId, hasPhoto }: Props) {
  const box = size === "sm" ? "size-8 text-2xs" : "size-10 text-sm";
  if (channel) {
    const Icon = isPrivate ? Lock : Hash;
    return (
      <span className={cn("grid shrink-0 place-items-center rounded-md bg-wt-surface-3 text-wt-text-muted", box)} aria-hidden>
        <Icon className={size === "sm" ? "size-4" : "size-[18px]"} />
      </span>
    );
  }
  return <FaceCircle name={name} photo={hasPhoto && userId ? endpoints.chat.personPhoto(userId) : null} size={size} />;
}
