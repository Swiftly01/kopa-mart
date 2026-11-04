import useUrlFilters from "@/hooks/useUrlFilters";
import type {
  ApplicationListParams,
  ApplicationStatus,
} from "@/types/familyHouseApplication";

export const APPLICATIONS_PAGE_SIZE = 10;

// the review queue opens on what needs a decision
export const DEFAULT_APPLICATION_STATUS: ApplicationStatus = "pending";

// ?status=&q=&page=
export default function useApplicationFilters() {
  const url = useUrlFilters();
  const status =
    (url.get("status") as ApplicationStatus) || DEFAULT_APPLICATION_STATUS;

  const params: ApplicationListParams = {
    status,
    search: url.search || undefined,
    page: url.page,
    limit: APPLICATIONS_PAGE_SIZE,
  };

  return {
    params,
    status,
    searchInput: url.searchInput,
    setSearchInput: url.setSearchInput,
    // the default tab is not written to the URL
    setStatus: (next: ApplicationStatus) =>
      url.set("status", next === DEFAULT_APPLICATION_STATUS ? "" : next),
    setPage: url.setPage,
  };
}
