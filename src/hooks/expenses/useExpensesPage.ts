"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { EXPENSE_DEFAULT_STATUS, EXPENSE_PAGE_SIZE, EXPENSE_SCOPE_LABEL } from "@/constants/expenses";
import { useAuth } from "@/context/AuthContext";
import { useExpenseList, useExpenseMeta } from "@/hooks/expenses/useExpenses";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { ExpenseClaim, ExpenseScope } from "@/types/expense";

const FINANCE_ROLES = ["ROLE_FINANCE", "ROLE_ADMIN"];
const SCOPES = Object.keys(EXPENSE_SCOPE_LABEL) as ExpenseScope[];

/** The page's address holds the tab, the open claim and the open form, because emails, notifications and Chat link to them. */
export function useExpensesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const url = useSearchParams();
  const { user } = useAuth();
  const meta = useExpenseMeta();

  const scope = SCOPES.find((value) => value === url.get("scope")) ?? "mine";
  const claimId = Number(url.get("claim")) || null;
  const isFinance = (user?.roles ?? []).some((role) => FINANCE_ROLES.includes(role));

  // UI state: the filters, before they become a request.
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>(EXPENSE_DEFAULT_STATUS[scope]);
  const [page, setPage] = useState(0);
  // The claim being changed (its form opens over the list), and whether the export dialog is open.
  const [editing, setEditing] = useState<ExpenseClaim | null>(null);
  const [exporting, setExporting] = useState(false);

  const list = useExpenseList({ scope, status, q: useSearchTerm(search), page });

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(url.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const tabs = useMemo(() => {
    const visible: Record<ExpenseScope, boolean> = {
      mine: true,
      team: Boolean(meta.data?.has_team) || scope === "team",
      finance: isFinance,
    };
    return SCOPES.filter((value) => visible[value]).map((value) => ({ value, label: EXPENSE_SCOPE_LABEL[value] }));
  }, [isFinance, meta.data?.has_team, scope]);

  return {
    meta: meta.data,
    list,
    scope,
    tabs,
    claimId,
    isFinance,
    search,
    status,
    page,
    totalPages: Math.max(1, Math.ceil((list.data?.total ?? 0) / EXPENSE_PAGE_SIZE)),
    editing,
    formOpen: url.get("new") === "1" || editing !== null,
    exporting,
    /** Something other than the tab's own starting filter is set. */
    filtered: search.trim() !== "" || status !== EXPENSE_DEFAULT_STATUS[scope],
    clearFilters: () => {
      setSearch("");
      setStatus(EXPENSE_DEFAULT_STATUS[scope]);
      setPage(0);
    },
    setPage,
    setExporting,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(0);
    },
    setStatus: (value: string) => {
      setStatus(value || EXPENSE_DEFAULT_STATUS.mine); // clearing the box means any status
      setPage(0);
    },
    setScope: (value: string) => {
      setStatus(EXPENSE_DEFAULT_STATUS[value as ExpenseScope]);
      setSearch("");
      setPage(0);
      go({ scope: value === "mine" ? null : value, claim: null });
    },
    openClaim: (id: number) => go({ claim: String(id) }),
    closeClaim: () => go({ claim: null }),
    openForm: () => go({ new: "1", claim: null }),
    edit: (claim: ExpenseClaim) => {
      setEditing(claim);
      go({ claim: null });
    },
    closeForm: () => {
      setEditing(null);
      go({ new: null });
    },
  };
}
