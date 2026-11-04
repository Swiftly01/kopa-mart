import { useQuery } from "@tanstack/react-query";
import { AdminFamilyHouseService } from "@/services/family-house/adminFamilyHouseService";
import { adminFamilyHouseKeys } from "../adminFamilyHouseKeys";

// dashboard counts: total, active, inactive, without admin, pending applications
export default function useGetAdminFamilyHouseStats() {
  return useQuery({
    queryKey: adminFamilyHouseKeys.stats(),
    queryFn: AdminFamilyHouseService.getStats,
  });
}
