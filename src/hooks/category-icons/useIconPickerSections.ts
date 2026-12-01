import { useMemo } from "react";
import {
  buildPackSections,
  searchPacks,
  type IconPackId,
} from "@/lib/category-icons";
import { useAllIconPacks } from "./useAllIconPacks";
import { useIconPack } from "./useIconPack";

// what the picker grid shows: one pack while browsing, every pack while searching
export function useIconPickerSections(activePackId: IconPackId, query: string) {
  const isSearching = query.trim().length > 0;

  const browse = useIconPack(isSearching ? undefined : activePackId);
  const search = useAllIconPacks(isSearching);

  const sections = useMemo(() => {
    if (isSearching) return searchPacks(search.packs, query);
    return browse.pack ? buildPackSections(browse.pack) : [];
  }, [isSearching, search.packs, browse.pack, query]);

  return {
    sections,
    isSearching,
    isLoading: isSearching ? search.isLoading : browse.isLoading,
    isError: !isSearching && browse.isError,
  };
}
