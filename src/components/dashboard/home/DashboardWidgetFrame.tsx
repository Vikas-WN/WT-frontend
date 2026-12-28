"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, EyeOff, GripVertical, Maximize2, Minimize2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOME_WIDGET_FRAME_COPY as COPY } from "@/constants/homeCards";
import { cn } from "@/lib/utils";
import type { WidgetSize } from "@/hooks/dashboard/useHomeDashboardLayout";

function FrameButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick?: () => void }) {
  return <Button type="button" variant="ghost" size="icon-xs" aria-label={label} title={label} disabled={!onClick} onClick={onClick}><Icon aria-hidden /></Button>;
}

export function DashboardWidgetFrame({
  id,
  title,
  size,
  editing,
  draggedId,
  onDragStart,
  onDrop,
  onDragEnd,
  onToggleSize,
  onHide,
  onMoveEarlier,
  onMoveLater,
  children,
}: {
  id: string;
  /** Names the widget in the edit buttons. */
  title: string;
  size: WidgetSize;
  editing: boolean;
  draggedId: string | null;
  onDragStart: (id: string) => void;
  onDrop: (id: string) => void;
  onDragEnd: () => void;
  onToggleSize: (id: string) => void;
  onHide: (id: string) => void;
  /** The same as dragging, for keyboard and touch. Undefined at either end. */
  onMoveEarlier?: () => void;
  onMoveLater?: () => void;
  children: ReactNode;
}) {
  // UI state: whether a dragged widget is over this one.
  const [isDropTarget, setIsDropTarget] = useState(false);
  const isDragging = draggedId === id;

  return (
    <div
      className={cn(
        // Heights are only pinned from lg up (where a card can span two rows). On a phone the grid row is the card's own content
        // height; pinning it there made iOS Safari size every row to the same short height and clip the cards.
        "min-w-0 @2xl:h-full @2xl:min-h-0",
        size === "wide" && "@2xl:col-span-2",
        editing && "relative rounded-lg outline outline-2 outline-transparent transition-[outline-color]",
        editing && isDropTarget && draggedId && draggedId !== id && "outline-[var(--wt-brand)]",
        isDragging && "opacity-40"
      )}
      draggable={editing}
      onDragStart={(e) => {
        if (!editing) return;
        e.dataTransfer.effectAllowed = "move";
        onDragStart(id);
      }}
      onDragOver={(e) => {
        if (!editing || !draggedId) return;
        // preventDefault is required to allow a drop here; the actual
        // reordering only happens once, on drop — not on every dragover
        // tick, which fires continuously while hovering and would otherwise
        // cause the dragged widget to ping-pong back and forth.
        e.preventDefault();
        if (!isDropTarget) setIsDropTarget(true);
      }}
      onDragLeave={() => setIsDropTarget(false)}
      onDrop={(e) => {
        if (!editing) return;
        e.preventDefault();
        setIsDropTarget(false);
        onDrop(id);
      }}
      onDragEnd={() => {
        setIsDropTarget(false);
        onDragEnd();
      }}
    >
      {editing ? (
        <div className="absolute right-2 top-2 z-10 flex items-center rounded-md border border-wt-border-md bg-wt-surface-1 p-0.5">
          <GripVertical className="mx-1 size-3.5 cursor-grab text-wt-text-faint active:cursor-grabbing" aria-hidden />
          <FrameButton icon={ArrowLeft} label={COPY.earlier(title)} onClick={onMoveEarlier} />
          <FrameButton icon={ArrowRight} label={COPY.later(title)} onClick={onMoveLater} />
          <FrameButton icon={size === "wide" ? Minimize2 : Maximize2} label={size === "wide" ? COPY.shrink(title) : COPY.widen(title)} onClick={() => onToggleSize(id)} />
          <FrameButton icon={EyeOff} label={COPY.hide(title)} onClick={() => onHide(id)} />
        </div>
      ) : null}
      <div inert={editing} className={cn("@2xl:h-full @2xl:min-h-0", editing && "select-none")}>{children}</div>
    </div>
  );
}
