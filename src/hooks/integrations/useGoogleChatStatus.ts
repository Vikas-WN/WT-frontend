"use client";

import { useQuery } from "@tanstack/react-query";

import { GOOGLE_CHAT_QUERY_KEY } from "@/constants/googleChat";
import { googleChatService } from "@/services/googleChat.service";

export function useGoogleChatStatus() {
  return useQuery({ queryKey: GOOGLE_CHAT_QUERY_KEY, queryFn: async () => (await googleChatService.status()).data });
}
