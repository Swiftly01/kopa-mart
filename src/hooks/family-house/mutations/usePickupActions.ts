import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LodgePickupService } from "@/services/family-house/lodgePickupService";
import type {
  GatePayload,
  PickupSettingsPayload,
} from "@/types/familyHousePickup";
import { familyHouseKeys } from "../familyHouseKeys";

// pickup settings and assembly gates. Gates are part of the lodge view and of
// the transit dashboard, so the whole lodge scope is refreshed.
export default function usePickupActions(lodgeId: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgeScope(lodgeId) }),
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgesAll() }),
    ]);

  const updateSettings = useMutation({
    mutationFn: (payload: PickupSettingsPayload) =>
      LodgePickupService.updateSettings(lodgeId, payload),
    onSuccess: refresh,
  });
  const addGate = useMutation({
    mutationFn: (payload: GatePayload) => LodgePickupService.addGate(lodgeId, payload),
    onSuccess: refresh,
  });
  const updateGate = useMutation({
    mutationFn: ({ gateId, payload }: { gateId: string; payload: GatePayload }) =>
      LodgePickupService.updateGate(lodgeId, gateId, payload),
    onSuccess: refresh,
  });
  const removeGate = useMutation({
    mutationFn: (gateId: string) => LodgePickupService.deleteGate(lodgeId, gateId),
    onSuccess: refresh,
  });

  return { updateSettings, addGate, updateGate, removeGate };
}
