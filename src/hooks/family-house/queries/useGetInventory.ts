import { useQuery } from "@tanstack/react-query";
import { LodgeInventoryService } from "@/services/family-house/lodgeInventoryService";
import { familyHouseKeys } from "../familyHouseKeys";

// rooms with their beds, loose beds and corpers still waiting for a bed
export default function useGetInventory(lodgeId: string) {
  return useQuery({
    queryKey: familyHouseKeys.inventory(lodgeId),
    queryFn: () => LodgeInventoryService.getInventory(lodgeId),
    enabled: Boolean(lodgeId),
  });
}
