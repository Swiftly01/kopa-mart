import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminUserKeys } from "@/hooks/admin/users/adminUserkeys";
import { AdminFamilyHouseService } from "@/services/family-house/adminFamilyHouseService";
import type {
  AdminFamilyHouse,
  CreateFamilyHousePayload,
  UpdateFamilyHousePayload,
} from "@/types/familyHouseAdmin";
import { adminFamilyHouseKeys } from "../adminFamilyHouseKeys";

// create and edit houses, assign / replace / remove their admin.
// The API answers with the full house, so it is written straight into the cache.
export default function useAdminFamilyHouseActions() {
  const queryClient = useQueryClient();

  const syncHouse = (house: AdminFamilyHouse) => {
    queryClient.setQueryData(adminFamilyHouseKeys.detail(house.id), house);
    // lists and counts (withoutAdmin, active...) may have moved
    return queryClient.invalidateQueries({ queryKey: adminFamilyHouseKeys.all });
  };

  // assigning or removing an admin changes users' roles; creating a house
  // changes the buyer's role too
  const syncRoles = (house: AdminFamilyHouse) => {
    queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
    return syncHouse(house);
  };

  const create = useMutation({
    mutationFn: (payload: CreateFamilyHousePayload) =>
      AdminFamilyHouseService.createHouse(payload),
    onSuccess: syncRoles,
  });

  const update = useMutation({
    mutationFn: ({
      houseId,
      payload,
    }: {
      houseId: string;
      payload: UpdateFamilyHousePayload;
    }) => AdminFamilyHouseService.updateHouse(houseId, payload),
    onSuccess: syncHouse,
  });

  const assignAdmin = useMutation({
    mutationFn: ({ houseId, userId }: { houseId: string; userId: string }) =>
      AdminFamilyHouseService.assignAdmin(houseId, userId),
    onSuccess: syncRoles,
  });

  const removeAdmin = useMutation({
    mutationFn: AdminFamilyHouseService.removeAdmin,
    onSuccess: syncRoles,
  });

  return { create, update, assignAdmin, removeAdmin };
}
