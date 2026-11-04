import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LodgePickupService } from "@/services/family-house/lodgePickupService";
import type { PickupBatch } from "@/types/familyHouse";
import type { BatchPayload } from "@/types/familyHousePickup";
import { familyHouseKeys } from "../familyHouseKeys";

// shuttle trips: add / edit / delete, move along (scheduled -> ... -> completed)
// and alert the riders. Trip changes also move bookings (boarded, arrived).
export default function useBatchActions(lodgeId: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgeScope(lodgeId) }),
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.bookingsAll() }),
    ]);

  const add = useMutation({
    mutationFn: (payload: BatchPayload) => LodgePickupService.addBatch(lodgeId, payload),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ batchId, payload }: { batchId: string; payload: BatchPayload }) =>
      LodgePickupService.updateBatch(lodgeId, batchId, payload),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (batchId: string) => LodgePickupService.deleteBatch(lodgeId, batchId),
    onSuccess: refresh,
  });
  const setStatus = useMutation({
    mutationFn: ({
      batchId,
      status,
    }: {
      batchId: string;
      status: PickupBatch["status"];
    }) => LodgePickupService.setBatchStatus(lodgeId, batchId, status),
    onSuccess: refresh,
  });
  const alertRiders = useMutation({
    mutationFn: ({ batchId, message }: { batchId: string; message: string }) =>
      LodgePickupService.alertRiders(lodgeId, batchId, message),
  });

  return { add, update, remove, setStatus, alertRiders };
}
