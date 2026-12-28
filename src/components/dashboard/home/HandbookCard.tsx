"use client";

import { useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { ExternalLink, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { endpoints } from "@/api/endpoints";
import { CardBody, CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { Button } from "@/components/ui/button";
import { HOME_HANDBOOK_COPY as COPY, HOME_QUERY_KEYS } from "@/constants/homeCards";
import { notifyError, notifySuccess } from "@/lib/notify";
import { handbookService, type HandbookInfo } from "@/services/handbook.service";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const MAX_HANDBOOK_BYTES = 25 * 1024 * 1024;

function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** "Employee_Handbook_V.1.3.pdf" (as stored) becomes "Employee Handbook V.1.3". */
function displayName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim() || COPY.fallbackName;
}

function formatUpdated(value: string): string {
  const date = new Date(value.includes("T") || value.includes("Z") ? value : value.replace(" ", "T") + "Z");
  return Number.isNaN(date.getTime()) ? "" : COPY.updated(date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
}

/** Admins put a new version here; the server keeps the old ones. */
function UploadButton({ replaces }: { replaces: boolean }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  // UI state: whether an upload is in flight.
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!(file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"))) return notifyError(COPY.notPdf);
    if (file.size > MAX_HANDBOOK_BYTES) return notifyError(COPY.tooBig);
    setUploading(true);
    try {
      queryClient.setQueryData<HandbookInfo>(HOME_QUERY_KEYS.handbook, await handbookService.upload(file));
      notifySuccess(COPY.uploaded);
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, COPY.uploadFailed));
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        aria-label={COPY.upload}
        onChange={(event) => {
          void upload(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <Button type="button" variant="ghost" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
        <Upload aria-hidden />
        {uploading ? COPY.uploading : replaces ? COPY.upload : COPY.uploadFirst}
      </Button>
    </>
  );
}

/** The company handbook. It opens in a new tab, where the browser's own viewer has search, zoom and download. */
export function HandbookCard({ query, canUpload }: { query: UseQueryResult<HandbookInfo>; canUpload: boolean }) {
  return (
    <HomeCard title={COPY.title}>
      <CardBody query={query} rows={2}>
        {(info) =>
          info.available ? (
            <>
              <p className="truncate text-sm text-wt-text" title={displayName(info.file_name)}>{displayName(info.file_name)}</p>
              <p className="text-xs text-wt-text-muted">{[formatUpdated(info.uploaded_at), formatSize(info.size_bytes)].filter(Boolean).join(" · ")}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Button variant="outline" size="sm" nativeButton={false} render={<a href={endpoints.handbook.file} target="_blank" rel="noopener noreferrer" />}>
                  <ExternalLink aria-hidden />
                  {COPY.open}
                </Button>
                {canUpload ? <UploadButton replaces /> : null}
              </div>
            </>
          ) : (
            <CardEmpty text={canUpload ? COPY.missingAdmin : COPY.missing} action={canUpload ? <UploadButton replaces={false} /> : undefined} />
          )
        }
      </CardBody>
    </HomeCard>
  );
}
