"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { EXPENSE_QUERY_KEYS } from "@/constants/expenses";
import { expenseService } from "@/services/expense.service";
import type { ExpenseClaimInput, ExpenseDecision, ExpenseListParams } from "@/types/expense";

export function useExpenseMeta() {
  return useQuery({ queryKey: EXPENSE_QUERY_KEYS.meta, queryFn: async () => (await expenseService.meta()).data });
}

export function useExpenseList(params: ExpenseListParams) {
  return useQuery({
    queryKey: EXPENSE_QUERY_KEYS.list(params),
    queryFn: async ({ signal }) => (await expenseService.list(params, signal)).data,
    placeholderData: keepPreviousData,
  });
}

export function useExpenseClaim(id: number | null) {
  return useQuery({
    queryKey: EXPENSE_QUERY_KEYS.detail(id ?? 0),
    queryFn: async () => (await expenseService.get(id ?? 0)).data,
    enabled: id !== null,
  });
}

export function useUploadReceipt() {
  return useMutation({ mutationFn: async (file: File) => (await expenseService.uploadReceipt(file)).data });
}

/** Sends a new claim, or the changed one when `id` is given. */
export function useSaveExpense(id: number | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (claim: ExpenseClaimInput) => (id === null ? expenseService.create(claim) : expenseService.update(id, claim)),
    onSettled: () => client.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all }),
  });
}

export function useDecideExpense(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (decision: ExpenseDecision) => expenseService.decide(id, decision),
    // Also after a failure: "already decided" means this copy is out of date.
    onSettled: () => client.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all }),
  });
}

export function useExportExpenses() {
  return useMutation({ mutationFn: expenseService.export });
}
