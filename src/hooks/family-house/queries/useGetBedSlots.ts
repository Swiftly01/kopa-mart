import { useQuery } from "@tanstack/react-query";
import { LodgeInventoryService } from "@/services/family-house/lodgeInventoryService";
import { familyHouseKeys } from "../familyHouseKeys";

export default function useGetBedSlots(lodgeId: string, enabled = true) {
  return useQuery({
    queryKey: familyHouseKeys.bedSlots(lodgeId),
    queryFn: () => LodgeInventoryService.getBedSlots(lodgeId),
    enabled: enabled && Boolean(lodgeId),
  });
}
