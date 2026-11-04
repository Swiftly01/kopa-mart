import { useQuery } from "@tanstack/react-query";
import { applicationKeys } from "@/hooks/admin/family-house-applications/applicationKeys";
import { FamilyHouseApplicationService } from "@/services/family-house/familyHouseApplicationService";

// pending / approved / rejected counts, for the tab badges
export default function useGetApplicationStats() {
  return useQuery({
    queryKey: applicationKeys.stats(),
    queryFn: FamilyHouseApplicationService.getStats,
  });
}
