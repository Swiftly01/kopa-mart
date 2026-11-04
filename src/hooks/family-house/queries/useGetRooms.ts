import { useQuery } from "@tanstack/react-query";
import { LodgeInventoryService } from "@/services/family-house/lodgeInventoryService";
import { familyHouseKeys } from "../familyHouseKeys";

// the room list of a lodge (used by pickers; the board has rooms with beds)
export default function useGetRooms(lodgeId: string, enabled = true) {
  return useQuery({
    queryKey: familyHouseKeys.rooms(lodgeId),
    queryFn: () => LodgeInventoryService.getRooms(lodgeId),
    enabled: enabled && Boolean(lodgeId),
  });
}
