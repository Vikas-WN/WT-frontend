"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { type ReactNode, useState } from "react";

import { ModalPanelContext } from "@/components/dashboard/ui/ModalPanelContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WIDTH_CLASS = { md: "sm:max-w-md", lg: "sm:max-w-xl", xl: "sm:max-w-3xl" } as const;

/** A panel from the right for a light task or a record's details, with the list still in view behind it. Handles focus, Escape and scroll. */
export function SidePanel({
  open,
  onClose,
  title,
  description,
  footer,
  width = "md",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Pinned at the bottom: the panel's main action first. */
  footer?: ReactNode;
  width?: keyof typeof WIDTH_CLASS;
  children: ReactNode;
}) {
  // Menus of the fields open inside the panel: outside it they would sit behind the backdrop and lose the focus.
  const [menuHost, setMenuHost] = useState<HTMLElement | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="wt-modal-overlay fixed inset-0 z-[200] bg-slate-950/40 dark:bg-black/60" />
        <Dialog.Popup className={cn("wt-side-panel fixed inset-y-0 right-0 z-[201] flex w-full flex-col border-l border-wt-border bg-wt-surface-1 text-wt-text shadow-xl outline-none", WIDTH_CLASS[width])}>
          <header className={cn("flex justify-between gap-3 border-b border-wt-border py-3 pl-5 pr-3 pt-[max(0.75rem,env(safe-area-inset-top))]", description ? "items-start" : "items-center")}>
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
              {description ? <Dialog.Description className="text-sm text-wt-text-muted">{description}</Dialog.Description> : null}
            </div>
            <Dialog.Close render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}><X aria-hidden /></Dialog.Close>
          </header>
          {/* Focusable, so the keyboard can scroll a panel that holds only text. */}
          <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto px-5 py-4 -outline-offset-2">
            <div ref={setMenuHost} className="relative">
              <ModalPanelContext.Provider value={menuHost}>{children}</ModalPanelContext.Provider>
            </div>
          </div>
          {footer ? <footer className="flex flex-wrap items-center gap-2 border-t border-wt-border px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</footer> : null}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
