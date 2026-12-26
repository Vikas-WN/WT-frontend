"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ShareEmailPreviewFrame } from "@/components/dashboard/apps/share/ShareEmailPreviewFrame";
import { ShareKeyFields } from "@/components/dashboard/apps/share/ShareKeyFields";
import { ShareKeySent } from "@/components/dashboard/apps/share/ShareKeySent";
import { SHARE_COPY as COPY } from "@/constants/keyShare";
import { useShareKeyForm } from "@/hooks/apps/useShareKeyForm";
import type { AppKeyResponse } from "@/types/apiKey";

/** Share an app key: details, an optional look at the email, then the access code. Mount it only while it is open. */
export function ShareKeyDialog({ app, onClose }: { app: AppKeyResponse; onClose: () => void }) {
  const form = useShareKeyForm(app);

  if (form.sent) {
    return (
      <WtFormDialog
        open
        title={COPY.sentTitle}
        description={COPY.sentDescription(form.sent.recipient_name, form.sent.recipient_email)}
        onClose={onClose}
        cancelLabel={COPY.done}
        maxWidthClass="max-w-xl"
      >
        <ShareKeySent share={form.sent} />
      </WtFormDialog>
    );
  }

  const previewAction = form.preview
    ? { label: COPY.backToForm, onClick: form.hidePreview }
    : { label: form.previewing ? COPY.previewLoading : COPY.preview, onClick: form.showPreview, disabled: !form.canPreview };

  return (
    <WtFormDialog
      open
      title={form.preview ? COPY.previewTitle : COPY.title(app.name)}
      description={COPY.description}
      onClose={onClose}
      onSubmit={form.send}
      submitLabel={COPY.send}
      submittingLabel={COPY.sending}
      submitDisabled={!form.canSend}
      loading={form.sending}
      secondaryAction={previewAction}
    >
      {form.preview ? <ShareEmailPreviewFrame preview={form.preview} /> : <ShareKeyFields app={app} form={form} />}
    </WtFormDialog>
  );
}
