import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import type { CelebrationChannelChange, CelebrationChannels, CelebrationOccasion, CelebrationPost, CelebrationPreview } from "@/types/celebrationPosts";

const json = (body: object) => ({ body: JSON.stringify(body), contentType: "application/json" }) as const;

export const celebrationPostsService = {
  upcoming: () => apiClient.get<ApiEnvelope<CelebrationPost[]>>(endpoints.celebrationPosts.base),
  saveWords: (one: CelebrationOccasion, words: string, authorId?: number) =>
    apiClient.put(endpoints.celebrationPosts.words, json({ user_id: one.user_id, on_date: one.on_date, words, author_id: authorId })),
  skip: (one: CelebrationOccasion, skipped: boolean) =>
    apiClient.put(endpoints.celebrationPosts.skip, json({ kind: one.kind, user_id: one.user_id, on_date: one.on_date, skipped })),
  preview: (preview: CelebrationPreview) => apiClient.post(endpoints.celebrationPosts.preview, json(preview)),
  channels: () => apiClient.get<ApiEnvelope<CelebrationChannels>>(endpoints.celebrationPosts.channels),
  saveChannel: ({ kind, space, enabled, add_webtrak = false }: CelebrationChannelChange) =>
    apiClient.put(endpoints.celebrationPosts.channel(kind), json({ space, enabled, add_webtrak })),
};
