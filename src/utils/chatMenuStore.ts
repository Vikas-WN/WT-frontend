import type { ChatMenu } from "@/types/chat";

export interface ChatMenuStore {
  get: () => ChatMenu | null;
  subscribe: (listener: () => void) => () => void;
  show: (menu: Omit<ChatMenu, "active">) => void;
  close: () => void;
  setActive: (index: number) => void;
  /** Handles a key while the list is open; true when it was used up. */
  key: (key: string) => boolean;
}

/** The list that opens on "@" or "/": written to by the editor (outside React), read by the component that draws it. */
export function createChatMenuStore(): ChatMenuStore {
  let menu: ChatMenu | null = null;
  const listeners = new Set<() => void>();
  const set = (next: ChatMenu | null) => {
    if (next === menu) return;
    menu = next;
    listeners.forEach((listener) => listener());
  };
  const move = (step: number) => {
    if (menu) set({ ...menu, active: (menu.active + step + menu.options.length) % menu.options.length });
    return true;
  };
  return {
    get: () => menu,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    show: (next) => set(next.options.length ? { ...next, active: 0 } : null),
    close: () => set(null),
    setActive: (active) => menu && set({ ...menu, active }),
    key: (key) => {
      if (!menu) return false;
      switch (key) {
        case "ArrowDown":
          return move(1);
        case "ArrowUp":
          return move(-1);
        case "Enter":
        case "Tab":
          menu.pick(menu.options[menu.active]);
          return true;
        default:
          return false;
      }
    },
  };
}
