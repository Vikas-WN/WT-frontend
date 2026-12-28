"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { CHAT_QUERY_KEYS } from "@/constants/chat";
import { CHAT_MENU_SIZE, CHAT_PAGE_SHORTCUTS } from "@/constants/chatComposer";
import { dashboardNavigation, filterVisibleNavigation } from "@/constants/dashboardNavigation";
import { useAuth } from "@/context/AuthContext";
import { chatService } from "@/services/chat.service";
import type { ChatMenuOption, ChatPerson } from "@/types/chat";
import { matchPeople } from "@/utils/chatDisplay";
import { TEXT_COMMANDS } from "@/utils/chatFiles";

const MEMBERS_FRESH_MS = 60_000;

/** The people "@" offers: the others in this conversation, or the given ones where there is no conversation. */
export function useMentionOptions(conversationId: number | null, given: readonly ChatPerson[] = []) {
  const members = useQuery({
    queryKey: CHAT_QUERY_KEYS.members(conversationId ?? 0),
    queryFn: async () => (await chatService.conversationMembers(conversationId ?? 0)).data ?? [],
    staleTime: MEMBERS_FRESH_MS,
    enabled: conversationId !== null,
  });
  return (query: string): ChatMenuOption[] =>
    matchPeople(conversationId === null ? given : (members.data ?? []), query, CHAT_MENU_SIZE).map((person) => ({
      id: String(person.user_id),
      label: person.name,
      detail: person.department ?? undefined,
      person,
    }));
}

/** The shortcuts this person may use: pages their role can open, and the text commands. */
export function useChatShortcuts() {
  const { user } = useAuth();
  const router = useRouter();
  const roles = user?.roles;

  const pages = useMemo((): ChatMenuOption[] => {
    const mine = roles ?? [];
    const visible = filterVisibleNavigation(dashboardNavigation, mine, { hasHrAccess: mine.includes("ROLE_HR") || mine.includes("ROLE_ADMIN") });
    const ids = new Set(visible.flatMap((item) => (item.kind === "group" ? item.children.map((child) => child.id) : [item.id])));
    return CHAT_PAGE_SHORTCUTS.filter((s) => ids.has(s.navId)).map((s) => ({ id: s.id, label: s.label, detail: `/${s.id}` }));
  }, [roles]);
  const commands = useMemo((): ChatMenuOption[] => TEXT_COMMANDS.map(({ command, result }) => ({ id: command, label: result, detail: command })), []);

  /** For what was typed after "/". A whole command (/shrug) offers nothing, so Enter sends it. */
  const find = (query: string): ChatMenuOption[] => {
    const typed = query.toLowerCase();
    if (commands.some((c) => c.id === `/${typed}`)) return [];
    return [...pages, ...commands].filter((option) => `${option.label} ${option.detail}`.toLowerCase().includes(typed));
  };

  /** Opens the page of a shortcut. False for a text command, which goes into the message instead. */
  const openPage = (option: ChatMenuOption): boolean => {
    const page = CHAT_PAGE_SHORTCUTS.find((s) => s.id === option.id);
    if (page) router.push(page.href);
    return Boolean(page);
  };

  return { pages, commands, find, openPage };
}
