import type { useClientPagination } from "@/hooks/useClientPagination";

/** What `useClientPagination` returns, for components that receive it. */
export type ClientPagination<T> = ReturnType<typeof useClientPagination<T>>;
