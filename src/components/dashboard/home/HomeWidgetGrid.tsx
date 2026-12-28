"use client";

import { useState } from "react";

import { DashboardWidgetFrame } from "@/components/dashboard/home/DashboardWidgetFrame";
import type { HomeWidget } from "@/components/dashboard/home/homeWidgets";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { HOME_CARD_COPY } from "@/constants/homeCards";
import { HOME_WIDGET_TITLES, type HomeWidgetId } from "@/constants/homeWidgets";
import type { useHomeDashboardLayout } from "@/hooks/dashboard/useHomeDashboardLayout";

type Layout = ReturnType<typeof useHomeDashboardLayout>;

/** The cards in this person's own order. Columns follow the width of the page area, not of the window. */
export function HomeWidgetGrid({ widgets, layout, editing }: { widgets: Record<HomeWidgetId, HomeWidget>; layout: Layout; editing: boolean }) {
  // UI state: the card being dragged.
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const visible = layout.layout.filter(({ id, hidden }) => {
    const widget = widgets[id as HomeWidgetId];
    return widget?.eligible && !hidden && (editing || !widget.empty);
  });
  if (visible.length === 0) return <EmptyState title={HOME_CARD_COPY.noneVisible} description={editing ? HOME_CARD_COPY.noneVisibleHintEditing : HOME_CARD_COPY.noneVisibleHint} />;

  const moveTo = (id: string, neighbour: string | undefined) => (neighbour ? () => layout.reorder(id, neighbour) : undefined);
  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @2xl:grid-flow-dense @2xl:auto-rows-min @2xl:grid-cols-2 @5xl:grid-cols-3">
        {visible.map(({ id, size }, index) => (
          <DashboardWidgetFrame
            key={id}
            id={id}
            title={HOME_WIDGET_TITLES[id as HomeWidgetId]}
            size={size}
            editing={editing}
            draggedId={draggedId}
            onDragStart={setDraggedId}
            onDrop={(targetId) => {
              if (draggedId) layout.reorder(draggedId, targetId);
              setDraggedId(null);
            }}
            onDragEnd={() => setDraggedId(null)}
            onToggleSize={layout.toggleSize}
            onHide={(hiddenId) => layout.setHidden(hiddenId, true)}
            onMoveEarlier={moveTo(id, visible[index - 1]?.id)}
            onMoveLater={moveTo(id, visible[index + 1]?.id)}
          >
            {widgets[id as HomeWidgetId].node}
          </DashboardWidgetFrame>
        ))}
      </div>
    </div>
  );
}
