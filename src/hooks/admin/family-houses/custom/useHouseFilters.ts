import useUrlFilters from "@/hooks/useUrlFilters";
import { toBool } from "@/lib/family-house/payloads";
import type { AdminFamilyHouseListParams } from "@/types/familyHouseAdmin";

export const HOUSES_PAGE_SIZE = 10;

// the super admin's house list: ?active=&admin=&state=&q=&page=
export default function useHouseFilters() {
  const url = useUrlFilters();

  const params: AdminFamilyHouseListParams = {
    isActive: toBool(url.get("active")),
    hasAdmin: toBool(url.get("admin")),
    stateCode: url.get("state") || undefined,
    search: url.search || undefined,
    page: url.page,
    limit: HOUSES_PAGE_SIZE,
  };

  const hasFilters = Boolean(
    params.isActive !== undefined ||
      params.hasAdmin !== undefined ||
      params.stateCode ||
      params.search,
  );

  return {
    params,
    hasFilters,
    searchInput: url.searchInput,
    setSearchInput: url.setSearchInput,
    setFilter: url.set,
    setPage: url.setPage,
    clear: url.clear,
  };
}
