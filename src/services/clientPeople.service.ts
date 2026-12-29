import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import type { ClientAllocationInput, ClientPeople, ClientPersonInput } from "@/types/clientPeople";

const json = (body: object) => ({ body: JSON.stringify(body), contentType: "application/json" }) as const;
const at = endpoints.clientPeople;

/** People of our clients. Every change answers with the whole list. */
export const clientPeopleService = {
  list: () => apiClient.get<ApiEnvelope<ClientPeople>>(at.base),
  add: (person: ClientPersonInput) => apiClient.post<ApiEnvelope<ClientPeople>>(at.base, json(person)),
  change: (userId: number, changes: { name?: string; active?: boolean }) => apiClient.patch<ApiEnvelope<ClientPeople>>(at.byId(userId), json(changes)),
  allocate: (userId: number, allocation: ClientAllocationInput) => apiClient.put<ApiEnvelope<ClientPeople>>(at.allocations(userId), json(allocation)),
  removeAllocation: (userId: number, projectId: number) => apiClient.delete<ApiEnvelope<ClientPeople>>(at.allocation(userId, projectId)),
  invite: (userId: number) => apiClient.post<ApiEnvelope<null>>(at.invite(userId)),
};
