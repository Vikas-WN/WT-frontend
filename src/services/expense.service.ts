import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import { ANY_EXPENSE_STATUS, EXPENSE_PAGE_SIZE, RECEIPT_TIMEOUT_MS } from "@/constants/expenses";
import type {
  ExpenseClaim,
  ExpenseClaimInput,
  ExpenseClaimPage,
  ExpenseDecision,
  ExpenseExportParams,
  ExpenseListParams,
  ExpenseMeta,
  ExpenseReceipt,
} from "@/types/expense";

const json = (body: object) => ({ body: JSON.stringify(body), contentType: "application/json" }) as const;

const statusQuery = (status: string) => (status && status !== ANY_EXPENSE_STATUS ? { claimStatus: status } : {});

export const expenseService = {
  meta: () => apiClient.get<ApiEnvelope<ExpenseMeta>>(endpoints.expenses.meta),

  list: ({ scope, status, q, page }: ExpenseListParams, signal?: AbortSignal) =>
    apiClient.get<ApiEnvelope<ExpenseClaimPage>>(endpoints.expenses.base, {
      query: { scope, page, size: EXPENSE_PAGE_SIZE, ...statusQuery(status), ...(q ? { q } : {}) },
      signal,
    }),

  get: (id: number) => apiClient.get<ApiEnvelope<ExpenseClaim>>(endpoints.expenses.byId(id)),

  uploadReceipt: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return apiClient.post<ApiEnvelope<ExpenseReceipt>>(endpoints.expenses.receipts, { body, timeoutMs: RECEIPT_TIMEOUT_MS });
  },

  create: (claim: ExpenseClaimInput) => apiClient.post<ApiEnvelope<ExpenseClaim>>(endpoints.expenses.base, json(claim)),

  update: (id: number, claim: ExpenseClaimInput) => apiClient.put<ApiEnvelope<ExpenseClaim>>(endpoints.expenses.byId(id), json(claim)),

  decide: (id: number, { action, ...body }: ExpenseDecision) =>
    apiClient.post<ApiEnvelope<ExpenseClaim>>(endpoints.expenses.action(id, action), json(body)),

  export: ({ from, to, status }: ExpenseExportParams) =>
    apiClient.get<Blob>(endpoints.expenses.export, {
      query: { fromDate: from, toDate: to, ...statusQuery(status) },
      responseType: "blob",
      timeoutMs: RECEIPT_TIMEOUT_MS,
    }),
};
