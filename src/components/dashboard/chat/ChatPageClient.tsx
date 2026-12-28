"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { ChatThread } from "@/components/dashboard/chat/ChatThread";
import { BrowseChannelsDialog, NewChannelDialog, NewMessageDialog, ReportMessageDialog } from "@/components/dashboard/chat/ChatDialogs";
import { ChatReportsDialog } from "@/components/dashboard/chat/ChatReportsDialog";
import { ConversationList } from "@/components/dashboard/chat/ConversationList";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { Button } from "@/components/ui/button";
import { CHAT_COPY as COPY } from "@/constants/chat";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useChatMembership, useChatReports } from "@/hooks/chat/useChatActions";
import { useChatConversations } from "@/hooks/chat/useChatConversations";
import { cn } from "@/lib/utils";

type Dialog = "new-message" | "new-channel" | "browse" | "reports" | null;

/** Chat: conversations on the left, the open conversation on the right (one at a time on a phone). */
export function ChatPageClient() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const conversations = useChatConversations();
  const { leave } = useChatMembership();
  // UI state: which dialog is open, and the message being reported.
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reportingId, setReportingId] = useState<number | null>(null);

  const isReviewer = Boolean(user?.roles?.some((r) => r === "ROLE_HR" || r === "ROLE_ADMIN"));
  const reportCount = useChatReports(isReviewer).reports.data?.length ?? 0;

  const selectedId = Number(params.get("c")) || null;
  const selected = useMemo(() => (conversations.data ?? []).find((c) => c.id === selectedId) ?? null, [conversations.data, selectedId]);

  const open = useCallback(
    (id: number | null) => router.push(id ? `${DASHBOARD_ROUTES.chat}?c=${id}` : DASHBOARD_ROUTES.chat),
    [router]
  );

  return (
    <DashboardPageShell className="max-w-none pb-0 pt-0">
      <h1 className="sr-only">{COPY.title}</h1>
      <div
        data-chat-page
        className="-mx-[var(--wt-page-pad)] grid h-[calc(100dvh-var(--wt-header-h)-env(safe-area-inset-top,0px))] grid-cols-1 overflow-hidden bg-wt-surface-1 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]"
      >
        <aside className={cn("min-h-0 border-wt-border md:border-r", selected ? "max-md:hidden" : "")}>
          <ConversationList
            conversations={conversations.data ?? []}
            loading={conversations.isLoading}
            failed={conversations.isError && !conversations.data}
            onRetry={() => void conversations.refetch()}
            selectedId={selectedId}
            onSelect={open}
            onNewMessage={() => setDialog("new-message")}
            onNewChannel={() => setDialog("new-channel")}
            onBrowse={() => setDialog("browse")}
            onReports={isReviewer ? () => setDialog("reports") : undefined}
            reportCount={reportCount}
          />
        </aside>
        <section className={cn("min-h-0 min-w-0", selected ? "" : "max-md:hidden")}>
          {selected ? (
            <ChatThread
              key={selected.id}
              conversation={selected}
              myName={user?.name ?? COPY.you}
              onBack={() => open(null)}
              onLeave={(id) => leave.mutate(id, { onSuccess: () => open(null) })}
              onReport={setReportingId}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-sm text-wt-text-muted">{COPY.pickOne}</p>
              <Button variant="outline" onClick={() => setDialog("new-message")}>
                {COPY.newMessage}
              </Button>
            </div>
          )}
        </section>
      </div>

      {dialog === "new-message" ? <NewMessageDialog onClose={() => setDialog(null)} onOpen={open} /> : null}
      {dialog === "new-channel" ? <NewChannelDialog onClose={() => setDialog(null)} onOpen={open} /> : null}
      {dialog === "browse" ? <BrowseChannelsDialog onClose={() => setDialog(null)} onOpen={open} /> : null}
      {dialog === "reports" ? <ChatReportsDialog onClose={() => setDialog(null)} /> : null}
      {reportingId !== null ? <ReportMessageDialog messageId={reportingId} onClose={() => setReportingId(null)} /> : null}
    </DashboardPageShell>
  );
}
