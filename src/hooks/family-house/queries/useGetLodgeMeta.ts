import { useQuery } from "@tanstack/react-query";
import { FamilyHouseService } from "@/services/family-house/familyHouseService";
import { familyHouseKeys } from "../familyHouseKeys";

// amenity presets and allowed values for the setup wizard; rarely changes
export default function useGetLodgeMeta() {
  return useQuery({
    queryKey: familyHouseKeys.meta(),
    queryFn: FamilyHouseService.getMeta,
    staleTime: 1000 * 60 * 60,
  });
}
