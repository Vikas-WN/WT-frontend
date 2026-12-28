/** How a saved Home layout meets the cards the app has now. No imports, so it can be unit-tested directly. */

export type WidgetSize = "normal" | "wide";
export type WidgetLayoutItem = { id: string; size: WidgetSize; hidden: boolean };
type Sizes = Readonly<Record<string, WidgetSize>>;

export function defaultLayout(order: readonly string[], sizes: Sizes = {}): WidgetLayoutItem[] {
  return order.map((id) => ({ id, size: sizes[id] ?? "normal", hidden: false }));
}

/**
 * Keeps the person's own order, sizes and hidden cards. Cards that no longer exist go; a new card takes the place it has
 * in the default order: right after the card before it, or first when there is none.
 */
export function reconcileLayout(order: readonly string[], saved: readonly WidgetLayoutItem[] | null, sizes: Sizes = {}): WidgetLayoutItem[] {
  if (!saved || saved.length === 0) return defaultLayout(order, sizes);
  const result = saved.filter((item) => order.includes(item.id));
  order.forEach((id, index) => {
    if (result.some((item) => item.id === id)) return;
    const before = index > 0 ? result.findIndex((item) => item.id === order[index - 1]) : -1;
    result.splice(before + 1, 0, { id, size: sizes[id] ?? "normal", hidden: false });
  });
  return result;
}
