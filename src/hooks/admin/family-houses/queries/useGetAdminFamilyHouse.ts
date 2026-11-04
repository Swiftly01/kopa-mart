import { useQuery } from "@tanstack/react-query";
import { AdminFamilyHouseService } from "@/services/family-house/adminFamilyHouseService";
import { adminFamilyHouseKeys } from "../adminFamilyHouseKeys";

export default function useGetAdminFamilyHouse(houseId: string | undefined) {
  return useQuery({
    queryKey: adminFamilyHouseKeys.detail(houseId ?? ""),
    queryFn: () => AdminFamilyHouseService.getHouse(houseId as string),
    enabled: Boolean(houseId),
  });
}
