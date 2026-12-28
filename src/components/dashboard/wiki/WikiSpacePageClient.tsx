"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { PolicyArticle } from "@/components/dashboard/wiki/PolicyArticle";
import { PolicyEditor } from "@/components/dashboard/wiki/PolicyEditor";
import { PolicyList } from "@/components/dashboard/wiki/PolicyList";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { POLICY_COPY as COPY } from "@/constants/policies";
import { useWikiSpace } from "@/hooks/wiki/useWikiSpace";
import type { WikiSpace } from "@/types/wiki";

/** A library of documents: the list, one to read, or the editor for HR and Admin. */
export function WikiSpacePageClient({ space }: { space: WikiSpace }) {
  const view = useWikiSpace(space);
  const current = view.view;
  return (
    <DashboardPageShell>
      {current.kind === "list" ? <PolicyList view={view} /> : null}
      {current.kind === "read" ? <PolicyArticle view={view} /> : null}
      {current.kind === "edit" ? (
        <PolicyEditor space={space} page={current.page} startCategory={view.category} onSaved={view.saved} onCancel={() => (current.page ? view.read(current.page.id) : view.toList())} />
      ) : null}
      <ConfirmDialog
        open={view.removing !== null}
        title={COPY.removeTitle}
        description={view.removing ? COPY.removeText(view.removing.title) : ""}
        confirmLabel={COPY.remove}
        tone="danger"
        loading={view.busy}
        onConfirm={() => void view.remove()}
        onCancel={() => view.askRemove(null)}
      />
    </DashboardPageShell>
  );
}
