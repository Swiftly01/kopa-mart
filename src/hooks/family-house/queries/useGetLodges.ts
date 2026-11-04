import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FamilyHouseService } from "@/services/family-house/familyHouseService";
import type { LodgeListParams } from "@/types/familyHouse";
import { familyHouseKeys } from "../familyHouseKeys";

// the lodges of the signed-in house admin's house
export default function useGetLodges(params: LodgeListParams = {}) {
  return useQuery({
    queryKey: familyHouseKeys.lodges(params),
    queryFn: () => FamilyHouseService.getLodges(params),
    placeholderData: keepPreviousData,
  });
}
