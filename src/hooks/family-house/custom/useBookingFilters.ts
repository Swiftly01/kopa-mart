import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "@/hooks/useDebounce";
import type { BookingListParams, BookingStatus } from "@/types/familyHouseBooking";

export const BOOKINGS_PAGE_SIZE = 10;

// The roster filters live in the URL (?status=&wing=&batch=&q=&page=&booking=),
// so a filtered view or an open dossier can be refreshed or shared.
export default function useBookingFilters(lodgeId: string, forcePickup = false) {
  const [searchParams, setSearchParams] = useSearchParams();
  const get = (key: string) => searchParams.get(key) ?? "";

  const urlSearch = get("q");
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debounced = useDebounce(searchInput, 400);

  const set = (key: string, value: string, resetPage = true) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (resetPage && key !== "page") next.delete("page");
        return next;
      },
      { replace: key === "q" },
    );

  // typing updates the URL after a short pause
  useEffect(() => {
    if (debounced !== urlSearch) set("q", debounced);
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const params: BookingListParams = {
    lodgeId,
    status: (get("status") as BookingStatus) || undefined,
    wing: (get("wing") as BookingListParams["wing"]) || undefined,
    pickupBatchId: get("batch") || undefined,
    transitStatus: (get("transit") as BookingListParams["transitStatus"]) || undefined,
    hasPickup: forcePickup ? true : undefined,
    search: urlSearch || undefined,
    page: Math.max(1, Number(get("page") || "1")),
    limit: BOOKINGS_PAGE_SIZE,
  };

  const hasFilters = Boolean(params.status || params.wing || params.pickupBatchId || params.transitStatus || params.search);

  return {
    params,
    hasFilters,
    searchInput,
    setSearchInput,
    setFilter: set,
    setPage: (page: number) => set("page", String(page), false),
    clear: () => {
      setSearchInput("");
      setSearchParams({});
    },
    selectedId: get("booking") || null,
    select: (id: string | null) => set("booking", id ?? "", false),
  };
}
