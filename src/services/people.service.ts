import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import type { PersonCard } from "@/types/person";

export const peopleService = {
  lookUp(people: string[]) {
    return apiClient.post<ApiEnvelope<PersonCard[]>>(endpoints.people.lookup, { contentType: "application/json", body: JSON.stringify({ people }) });
  },
};
