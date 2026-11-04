import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CorperLodgeService } from "@/services/family-house/corperLodgeService";
import type { CorperLodgeParams } from "@/types/corperLodge";
import { corperLodgeKeys } from "../corperLodgeKeys";

// published lodges that still have room
export default function useBrowseLodges(params: CorperLodgeParams = {}) {
  return useQuery({
    queryKey: corperLodgeKeys.browse(params),
    queryFn: () => CorperLodgeService.search(params),
    placeholderData: keepPreviousData,
  });
}
