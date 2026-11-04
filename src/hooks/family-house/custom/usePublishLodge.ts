import type { AxiosError } from "axios";
import appToast from "@/lib/appToast";
import { handleAxiosError } from "@/lib/utils/errors/errorHandler";
import { SETUP_STEPS } from "@/constant/familyHouse";
import type { SetupStepKey } from "@/types/familyHouse";
import useLodgeActions from "../mutations/useLodgeActions";

// publish / unpublish with the "finish these steps first" reply turned into a
// readable message and a jump to the first step that is still open
export default function usePublishLodge(
  lodgeId: string,
  goToStep?: (step: number) => void,
) {
  const { publish, unpublish } = useLodgeActions();

  const publishNow = () =>
    publish.mutate(lodgeId, {
      onSuccess: () =>
        appToast({
          title: "Lodge published",
          description: "Incoming corpers can now book beds.",
        }),
      onError: (error) => {
        const data = (error as AxiosError<{ missing?: SetupStepKey[] }>)
          .response?.data;
        const missing = data?.missing;
        if (!missing?.length) return handleAxiosError(error as AxiosError);

        const labels = SETUP_STEPS.filter((s) => missing.includes(s.key));
        appToast({
          title: "Finish setup first",
          description: `Still needed: ${labels.map((s) => s.title).join(", ")}`,
          variant: "destructive",
        });
        if (labels[0]) goToStep?.(labels[0].step);
      },
    });

  const unpublishNow = () =>
    unpublish.mutate(lodgeId, {
      onSuccess: () => appToast({ title: "Lodge unpublished" }),
      onError: (error) => handleAxiosError(error as AxiosError),
    });

  return {
    publishNow,
    unpublishNow,
    isPublishing: publish.isPending,
    isUnpublishing: unpublish.isPending,
  };
}
