import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LodgeInventoryService } from "@/services/family-house/lodgeInventoryService";
import type {
  CreateBedSlotPayload,
  GenerateBedsPayload,
  UpdateBedSlotPayload,
} from "@/types/familyHouse";
import { familyHouseKeys } from "../familyHouseKeys";

// bed slots + auto-distribute. Beds feed the lodge counters, the inventory
// board and the roster, so all of them are refreshed together.
export default function useBedSlotActions(lodgeId: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgeScope(lodgeId) }),
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgesAll() }),
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.bookingsAll() }),
    ]);

  const add = useMutation({
    mutationFn: (payload: CreateBedSlotPayload) =>
      LodgeInventoryService.addBedSlot(lodgeId, payload),
    onSuccess: refresh,
  });
  const generate = useMutation({
    mutationFn: (payload: GenerateBedsPayload) =>
      LodgeInventoryService.generateBedSlots(lodgeId, payload),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({
      slotId,
      payload,
    }: {
      slotId: string;
      payload: UpdateBedSlotPayload;
    }) => LodgeInventoryService.updateBedSlot(lodgeId, slotId, payload),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (slotId: string) =>
      LodgeInventoryService.deleteBedSlot(lodgeId, slotId),
    onSuccess: refresh,
  });
  const autoAssign = useMutation({
    mutationFn: () => LodgeInventoryService.autoAssign(lodgeId),
    onSuccess: refresh,
  });

  return { add, generate, update, remove, autoAssign };
}
