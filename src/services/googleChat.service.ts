import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import type { GoogleChatStatus } from "@/types/googleChat";

export const googleChatService = {
  status: () => apiClient.get<ApiEnvelope<GoogleChatStatus>>(endpoints.googleChat.status),
};
