import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import type { ClientPagination } from "@/types/clientPagination";

/** The pager for a list; not drawn while everything fits on the smallest page. */
export function PagedFooter<T>({ pagination, smallestPage = 10, loading = false }: { pagination: ClientPagination<T>; smallestPage?: number; loading?: boolean }) {
  if (pagination.totalItems <= smallestPage) return null;
  return (
    <div className="wt-data-pagination">
    <ListPagination
      page={pagination.page}
      totalPages={pagination.totalPages}
      totalItems={pagination.totalItems}
      rangeStart={pagination.rangeStart}
      rangeEnd={pagination.rangeEnd}
      pageSize={pagination.pageSize}
      pageSizeOptions={pagination.pageSizeOptions}
      onPageChange={pagination.setPage}
      onPageSizeChange={pagination.setPageSize}
      loading={loading}
    />
    </div>
  );
}
