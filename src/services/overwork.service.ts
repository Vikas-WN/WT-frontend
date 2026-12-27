import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import type { OverworkAlert, OverworkAnswer } from "@/types/overwork";

export const overworkService = {
  list: () => apiClient.get<ApiEnvelope<OverworkAlert[]>>(endpoints.overwork.base),

  acknowledge: (id: number, answer: OverworkAnswer) =>
    apiClient.post<ApiEnvelope<OverworkAlert>>(endpoints.overwork.acknowledge(id), {
      body: JSON.stringify(answer),
      contentType: "application/json",
    }),
};
