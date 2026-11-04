import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FamilyHouseService } from "@/services/family-house/familyHouseService";
import type { Lodge, LodgeAvailability, LodgePayload } from "@/types/familyHouse";
import { familyHouseKeys } from "../familyHouseKeys";

// create, edit, publish and archive lodges. The API answers with the full lodge
// view, so it is written straight into the cache (no extra refetch).
export default function useLodgeActions() {
  const queryClient = useQueryClient();

  const syncLodge = (lodge: Lodge) => {
    queryClient.setQueryData(familyHouseKeys.lodge(lodge.id), lodge);
    return queryClient.invalidateQueries({
      queryKey: familyHouseKeys.lodgesAll(),
    });
  };

  const create = useMutation({
    mutationFn: (payload: LodgePayload) => FamilyHouseService.createLodge(payload),
    onSuccess: syncLodge,
  });
  const update = useMutation({
    mutationFn: ({
      lodgeId,
      payload,
    }: {
      lodgeId: string;
      payload: LodgePayload;
    }) => FamilyHouseService.updateLodge(lodgeId, payload),
    onSuccess: (lodge) => {
      syncLodge(lodge);
      // inventory mode / bed tracking change what the other screens show
      queryClient.invalidateQueries({
        queryKey: familyHouseKeys.inventory(lodge.id),
      });
    },
  });
  const publish = useMutation({
    mutationFn: FamilyHouseService.publishLodge,
    onSuccess: syncLodge,
  });
  const unpublish = useMutation({
    mutationFn: FamilyHouseService.unpublishLodge,
    onSuccess: syncLodge,
  });
  const setAvailability = useMutation({
    mutationFn: ({
      lodgeId,
      availability,
    }: {
      lodgeId: string;
      availability: LodgeAvailability;
    }) => FamilyHouseService.setAvailability(lodgeId, availability),
    onSuccess: syncLodge,
  });
  const archive = useMutation({
    mutationFn: FamilyHouseService.archiveLodge,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.all }),
  });

  return { create, update, publish, unpublish, setAvailability, archive };
}
