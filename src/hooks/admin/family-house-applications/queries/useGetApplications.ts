import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { applicationKeys } from "@/hooks/admin/family-house-applications/applicationKeys";
import { FamilyHouseApplicationService } from "@/services/family-house/familyHouseApplicationService";
import type { ApplicationListParams } from "@/types/familyHouseApplication";

// the super admin's review queue (filter by status; search house or applicant)
export default function useGetApplications(params: ApplicationListParams = {}) {
  return useQuery({
    queryKey: applicationKeys.queue(params),
    queryFn: () => FamilyHouseApplicationService.getApplications(params),
    placeholderData: keepPreviousData,
  });
}
