import { useQuery } from "@tanstack/react-query";
import { FamilyHouseService } from "@/services/family-house/familyHouseService";
import { familyHouseKeys } from "../familyHouseKeys";

// the house the signed-in house admin runs
export default function useGetMyHouse(enabled = true) {
  return useQuery({
    queryKey: familyHouseKeys.house(),
    queryFn: FamilyHouseService.getMyHouse,
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}
