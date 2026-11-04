import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AdminFamilyHouseService } from "@/services/family-house/adminFamilyHouseService";
import type { AdminFamilyHouseListParams } from "@/types/familyHouseAdmin";
import { adminFamilyHouseKeys } from "../adminFamilyHouseKeys";

// every family house (filter by active, admin, state and name)
export default function useGetAdminFamilyHouses(
  params: AdminFamilyHouseListParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: adminFamilyHouseKeys.list(params),
    queryFn: () => AdminFamilyHouseService.getHouses(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}
