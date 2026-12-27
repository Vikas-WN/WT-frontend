import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import type { GoogleAccountFinish, GoogleAccountStatus } from "@/types/googleAccount";

export const googleAccountService = {
  status: () => apiClient.get<ApiEnvelope<GoogleAccountStatus>>(endpoints.googleAccount.mine),
  start: () => apiClient.post<ApiEnvelope<{ url: string }>>(endpoints.googleAccount.start),
  finish: (back: GoogleAccountFinish) => apiClient.post<ApiEnvelope<GoogleAccountStatus>>(endpoints.googleAccount.finish, { body: JSON.stringify(back), contentType: "application/json" }),
  disconnect: () => apiClient.delete<ApiEnvelope<null>>(endpoints.googleAccount.mine),
};
