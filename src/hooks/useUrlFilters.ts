import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "@/hooks/useDebounce";

// List screens keep their filters, search and page in the URL, so a filtered
// view survives a refresh and can be shared. Typing in the search box updates
// the URL after a short pause; any filter change goes back to page 1.
export default function useUrlFilters(searchKey = "q") {
  const [searchParams, setSearchParams] = useSearchParams();
  const get = (key: string) => searchParams.get(key) ?? "";

  const urlSearch = get(searchKey);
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
      { replace: key === searchKey },
    );

  useEffect(() => {
    if (debounced !== urlSearch) set(searchKey, debounced);
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    get,
    set,
    search: urlSearch,
    searchInput,
    setSearchInput,
    page: Math.max(1, Number(get("page") || "1")),
    setPage: (page: number) => set("page", String(page), false),
    clear: () => {
      setSearchInput("");
      setSearchParams({});
    },
  };
}
