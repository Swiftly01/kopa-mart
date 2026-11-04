import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LodgeInventoryService } from "@/services/family-house/lodgeInventoryService";
import type { RoomPayload } from "@/types/familyHouse";
import { familyHouseKeys } from "../familyHouseKeys";

export default function useRoomActions(lodgeId: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgeScope(lodgeId) });

  const add = useMutation({
    mutationFn: (payload: RoomPayload) =>
      LodgeInventoryService.addRoom(lodgeId, payload),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ roomId, payload }: { roomId: string; payload: RoomPayload }) =>
      LodgeInventoryService.updateRoom(lodgeId, roomId, payload),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (roomId: string) => LodgeInventoryService.deleteRoom(lodgeId, roomId),
    onSuccess: refresh,
  });

  return { add, update, remove };
}
