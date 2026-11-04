import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FamilyHouseService } from "@/services/family-house/familyHouseService";
import { familyHouseKeys } from "../familyHouseKeys";

// lodge photos: upload, label / make cover, remove. Each call returns the whole
// gallery; the lodge view also carries the photo count for the setup progress,
// so the lodge is refreshed after every change.
export default function usePhotoActions(lodgeId: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodge(lodgeId) }),
      queryClient.invalidateQueries({ queryKey: familyHouseKeys.lodgesAll() }),
    ]);

  const upload = useMutation({
    mutationFn: (files: File[]) => FamilyHouseService.uploadImages(lodgeId, files),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({
      imageId,
      payload,
    }: {
      imageId: string;
      payload: { label?: string | null; isCover?: boolean };
    }) => FamilyHouseService.updateImage(lodgeId, imageId, payload),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (imageId: string) =>
      FamilyHouseService.deleteImage(lodgeId, imageId),
    onSuccess: refresh,
  });

  return { upload, update, remove };
}
