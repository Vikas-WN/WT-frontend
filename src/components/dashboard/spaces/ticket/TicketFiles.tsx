"use client";

import { FileText, Film, LoaderCircle, Paperclip, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { AudienceChoice, AudienceMark } from "@/components/dashboard/spaces/ticket/Audience";
import { TicketSection } from "@/components/dashboard/spaces/ticket/TicketSection";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TICKET_COPY as COPY } from "@/constants/spaces";
import { useTicketFiles } from "@/hooks/spaces/useTicketFiles";
import type { ChangeTicket } from "@/hooks/spaces/useTickets";
import { cn } from "@/lib/utils";
import { spaceService } from "@/services/space.service";
import type { Space, Ticket, TicketFile } from "@/types/space";
import { formatBytes } from "@/utils/chatFiles";
import { storedDocumentHref } from "@/utils/documentLinks";
import { TICKET_FILE_ACCEPT } from "@/utils/ticketFiles";

function Preview({ file }: { file: TicketFile }) {
  if (file.content_type.startsWith("image/")) {
    // eslint-disable-next-line @next/next/no-img-element -- same-origin, access-checked download route
    return <img src={storedDocumentHref(file.ref)} alt="" loading="lazy" className="size-12 rounded object-cover" />;
  }
  const Icon = file.content_type.startsWith("video/") ? Film : FileText;
  return <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded bg-wt-surface-3 text-wt-text-muted"><Icon className="size-5" /></span>;
}

export function TicketFiles({ space, ticket, canWrite, change }: { space: Space; ticket: Ticket; canWrite: boolean; change: ChangeTicket }) {
  const picker = useRef<HTMLInputElement>(null);
  // UI state: the file somebody asked to remove, until they confirm.
  const [removing, setRemoving] = useState<TicketFile | null>(null);
  const mayRemove = (file: TicketFile) => canWrite && (file.uploaded_by.user_id === space.me || space.role === "ADMIN");
  // Who the next files are for: the team, until somebody says otherwise.
  const [teamOnly, setTeamOnly] = useState(true);
  const withClient = space.clients_allowed && !space.as_client;
  const { sending, over, room, add, drop } = useTicketFiles(space, ticket, change, teamOnly);
  const mayAdd = canWrite && room > 0;
  const empty = ticket.file_list.length === 0 && sending.length === 0;
  const button = mayAdd && !empty ? <Button variant="ghost" size="sm" onClick={() => picker.current?.click()}><Paperclip aria-hidden /> {COPY.addFile}</Button> : null;

  return (
    <TicketSection title={COPY.files} action={button}>
      <input ref={picker} type="file" multiple hidden accept={TICKET_FILE_ACCEPT} aria-label={COPY.addFile} onChange={(event) => { add([...(event.target.files ?? [])]); event.target.value = ""; }} />
      {mayAdd && withClient ? <div className="mb-2"><AudienceChoice teamOnly={teamOnly} onChange={setTeamOnly} /></div> : null}
      <div {...(mayAdd ? drop : null)} className={cn("rounded-lg", over && "outline-2 outline-dashed outline-offset-4 outline-wt-brand")}>
      {empty && !mayAdd ? <p className="text-sm text-wt-text-muted">{COPY.none}</p> : null}
      {empty && mayAdd ? (
        <button type="button" onClick={() => picker.current?.click()} className="flex w-full cursor-pointer flex-col items-center gap-0.5 rounded-lg border border-dashed border-wt-border-hi px-4 py-4 text-sm text-wt-text outline-none hover:border-wt-brand hover:bg-wt-surface-2 focus-visible:ring-2 focus-visible:ring-wt-brand">
          <span className="flex items-center gap-2 font-medium"><Paperclip aria-hidden className="size-4" /> {COPY.dropFiles}</span>
          <span className="text-xs text-wt-text-muted">{COPY.fileRules}</span>
        </button>
      ) : null}
      <ul aria-live="polite" className="flex flex-wrap gap-2">
        {ticket.file_list.map((file) => (
          <li key={file.id} className="flex items-center rounded-md border border-wt-border">
            <a href={storedDocumentHref(file.ref)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-md p-1.5 pr-3 hover:bg-wt-surface-2">
              <Preview file={file} />
              <span className="min-w-0 max-w-40">
                <span className="block truncate text-xs font-medium text-wt-text">{file.name}</span>
                <span className="block truncate text-2xs text-wt-text-muted">{formatBytes(file.size_bytes)} · <SpaceName person={file.uploaded_by} /></span>
                {withClient && !file.uploaded_by.client ? <AudienceMark teamOnly={file.team_only} /> : null}
              </span>
            </a>
            {mayRemove(file) ? <Button variant="ghost" size="icon-sm" aria-label={COPY.removeFile(file.name)} onClick={() => setRemoving(file)}><Trash2 aria-hidden /></Button> : null}
          </li>
        ))}
        {sending.map((name, index) => (
          <li key={`${name} ${index}`} className="flex items-center gap-2 rounded-md border border-dashed border-wt-border p-1.5 pr-3">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded bg-wt-surface-3 text-wt-text-muted"><LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" /></span>
            <span className="min-w-0 max-w-40"><span className="block truncate text-xs font-medium text-wt-text">{name}</span><span className="block text-2xs text-wt-text-muted">{COPY.sending}</span></span>
          </li>
        ))}
      </ul>
      </div>
      <ConfirmDialog
        open={removing !== null}
        tone="danger"
        title={COPY.removeFileTitle}
        description={COPY.removeFileHint}
        confirmLabel={COPY.remove}
        loading={change.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) change.mutate(() => spaceService.removeFile(space.key, ticket.number, removing.id), { onSettled: () => setRemoving(null) }); }}
      />
    </TicketSection>
  );
}
