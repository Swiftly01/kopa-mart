import { useQuery } from "@tanstack/react-query";
import { applicationKeys } from "@/hooks/admin/family-house-applications/applicationKeys";
import { FamilyHouseApplicationService } from "@/services/family-house/familyHouseApplicationService";

export default function useGetApplication(applicationId: string | undefined) {
  return useQuery({
    queryKey: applicationKeys.detail(applicationId ?? ""),
    queryFn: () =>
      FamilyHouseApplicationService.getApplication(applicationId as string),
    enabled: Boolean(applicationId),
  });
}
