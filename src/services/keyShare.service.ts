import { endpoints } from "@/api/endpoints";
import { apiClient } from "@/api/httpClient";
import { SHARE_TIMEOUT_MS } from "@/constants/keyShare";
import type {
  CollectedKey,
  KeyShare,
  KeyShareCreated,
  KeySharePreview,
  ShareEmailPreview,
  ShareKeyDraft,
  ShareKeyRequest,
} from "@/types/keyShare";

const json = (body: object) => ({ body: JSON.stringify(body), contentType: "application/json" }) as const;

export const keyShareService = {
  list: (appId: number) => apiClient.get<KeyShare[]>(endpoints.apps.shares(appId)),

  previewEmail: (appId: number, draft: ShareKeyDraft) =>
    apiClient.post<ShareEmailPreview>(endpoints.apps.sharePreview(appId), json(draft)),

  share: (appId: number, request: ShareKeyRequest) =>
    apiClient.post<KeyShareCreated>(endpoints.apps.shares(appId), { ...json(request), timeoutMs: SHARE_TIMEOUT_MS }),

  cancel: (appId: number, shareId: number) =>
    apiClient.delete<{ message: string }>(endpoints.apps.share(appId, shareId)),

  /** For the recipient, who may have no account. The token goes in the body, never in an address. */
  preview: (token: string) =>
    apiClient.post<KeySharePreview>(endpoints.keyShares.preview, { ...json({ token }), skipAuth: true }),

  collect: (token: string, code: string) =>
    apiClient.post<CollectedKey>(endpoints.keyShares.open, { ...json({ token, code, accepted: true }), skipAuth: true }),
};
