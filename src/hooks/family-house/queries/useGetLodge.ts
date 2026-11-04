import { useQuery } from "@tanstack/react-query";
import { FamilyHouseService } from "@/services/family-house/familyHouseService";
import { familyHouseKeys } from "../familyHouseKeys";

// the full lodge view (also carries photos, beds, pickup and setup progress)
export default function useGetLodge(lodgeId: string) {
  return useQuery({
    queryKey: familyHouseKeys.lodge(lodgeId),
    queryFn: () => FamilyHouseService.getLodge(lodgeId),
    enabled: Boolean(lodgeId),
  });
}
