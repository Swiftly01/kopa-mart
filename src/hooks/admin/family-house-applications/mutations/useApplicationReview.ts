import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminFamilyHouseKeys } from "@/hooks/admin/family-houses/adminFamilyHouseKeys";
import { adminUserKeys } from "@/hooks/admin/users/adminUserkeys";
import { applicationKeys } from "@/hooks/admin/family-house-applications/applicationKeys";
import { FamilyHouseApplicationService } from "@/services/family-house/familyHouseApplicationService";
import type { FamilyHouseApplication } from "@/types/familyHouseApplication";

// approve or reject an application. Approving also creates a house and changes
// the applicant's role, so houses, counts and users refresh with the queue.
export default function useApplicationReview() {
  const queryClient = useQueryClient();

  const syncApplication = (application: FamilyHouseApplication) => {
    queryClient.setQueryData(applicationKeys.detail(application.id), application);
    return queryClient.invalidateQueries({ queryKey: applicationKeys.all });
  };

  const approve = useMutation({
    mutationFn: FamilyHouseApplicationService.approve,
    onSuccess: (application) => {
      queryClient.invalidateQueries({ queryKey: adminFamilyHouseKeys.all });
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
      return syncApplication(application);
    },
  });

  const reject = useMutation({
    mutationFn: ({
      applicationId,
      reason,
    }: {
      applicationId: string;
      reason: string;
    }) => FamilyHouseApplicationService.reject(applicationId, reason),
    onSuccess: (application) => {
      // the pending count on the house stats drops too
      queryClient.invalidateQueries({ queryKey: adminFamilyHouseKeys.stats() });
      return syncApplication(application);
    },
  });

  return { approve, reject };
}
