/** Someone from a client: they have a space and nothing else. The backend refuses everything that is not listed for them;
 * what is here only keeps them away from pages that would come up empty. */
const CLIENT_ROLE = "ROLE_EXTERNAL";
const CLIENT_PAGES = ["/dashboard/spaces", "/dashboard/settings", "/guide"] as const;

export function isClientAccount(roles: readonly string[] | null | undefined): boolean {
  return roles?.includes(CLIENT_ROLE) ?? false;
}

export function clientMayOpen(pathname: string): boolean {
  return CLIENT_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));
}
