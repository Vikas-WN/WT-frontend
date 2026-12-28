import { endpoints } from "@/api/endpoints";
import { apiClient } from "@/api/httpClient";
import type { TimelogTaskSettingsData } from "@/types/timelogTaskSettings";

export const timelogTaskSettingsService = {
  get: () => apiClient.get<TimelogTaskSettingsData>(endpoints.timelog.taskSettings),
  save: (settings: Required<TimelogTaskSettingsData>) =>
    apiClient.put<TimelogTaskSettingsData>(endpoints.timelog.taskSettings, { contentType: "application/json", body: JSON.stringify(settings) }),
};
