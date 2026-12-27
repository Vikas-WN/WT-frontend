"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { CelebrationMessages } from "@/components/dashboard/celebrations/CelebrationMessages";
import { FieldLabel } from "@/components/dashboard/ui/forms";
import { LimitedTextarea } from "@/components/dashboard/ui/LimitedTextarea";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY, CELEBRATION_DIALOG_COPY as COPY, CELEBRATION_KIND, CELEBRATION_MAX_WORDS } from "@/constants/celebrationPosts";
import { usePreviewCelebration, useSaveWords, useSkipCelebration } from "@/hooks/celebrations/useCelebrationPosts";
import type { CelebrationMessage, CelebrationPost } from "@/types/celebrationPosts";
import { formatApiDateDisplay } from "@/utils/apiDate";

const FIELD_ID = "celebration-words";

/** Write the message, and for HR also leave the post out or see it first. */
export function CelebrationPostDialog({ post, onClose }: { post: CelebrationPost; onClose: () => void }) {
  // UI state: the message being typed, before it is saved.
  const [words, setWords] = useState(post.messages.find((one) => one.mine)?.words ?? "");
  // UI state: whose message is being written. Null is the reader's own; HR may correct someone else's.
  const [author, setAuthor] = useState<CelebrationMessage | null>(null);
  const save = useSaveWords();
  const skip = useSkipCelebration();
  const preview = usePreviewCelebration();
  const isSkipped = post.status === "SKIPPED";
  const { kind, user_id, on_date } = post;
  const mine = post.messages.find((one) => one.mine);
  const saved = (author ?? mine)?.words ?? "";
  const choose = (next: CelebrationMessage | null) => {
    setAuthor(next);
    setWords((next ?? mine)?.words ?? "");
  };
  return (
    <WtFormDialog
      open
      title={`${CELEBRATION_KIND[kind].label}: ${post.name}`}
      description={[formatApiDateDisplay(on_date), post.years ? CELEBRATION_COPY.years(post.years) : null].filter(Boolean).join(" · ")}
      onClose={onClose}
      cancelLabel={COPY.close}
      onSubmit={post.can_write ? () => save.mutate({ one: post, words: words.trim(), authorId: author?.author_id }, { onSuccess: onClose }) : undefined}
      submitLabel={post.can_write ? COPY.save : undefined}
      submittingLabel={COPY.saving}
      submitDisabled={words.trim() === saved}
      loading={save.isPending}
      maxWidthClass="max-w-xl"
      secondaryAction={
        post.can_skip
          ? { label: isSkipped ? COPY.restore : COPY.skip, onClick: () => skip.mutate({ one: post, skipped: !isSkipped }, { onSuccess: onClose }), disabled: skip.isPending }
          : undefined
      }
    >
      <div className="space-y-3">
        {post.can_write ? (
          <div className="flex flex-col gap-1.5">
            <CelebrationMessages messages={post.messages.filter((one) => !one.mine)} waitingFor={post.waiting_for} editing={author} onEdit={post.can_skip ? choose : undefined} />
            <FieldLabel htmlFor={FIELD_ID} label={author ? COPY.theirs(author.name) : COPY.label} />
            <LimitedTextarea id={FIELD_ID} value={words} onChange={setWords} max={CELEBRATION_MAX_WORDS} rows={6} placeholder={COPY.placeholder} hint={COPY.hint} />
          </div>
        ) : null}
        {post.can_skip ? (
          <Button variant="outline" size="sm" disabled={preview.isPending} onClick={() => preview.mutate({ kind, user_id, on_date, to: "me" })}>
            {CELEBRATION_COPY.testMe}
          </Button>
        ) : null}
      </div>
    </WtFormDialog>
  );
}
