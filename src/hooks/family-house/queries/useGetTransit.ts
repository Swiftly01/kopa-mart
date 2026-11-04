import { useQuery } from "@tanstack/react-query";
import { LodgePickupService } from "@/services/family-house/lodgePickupService";
import { familyHouseKeys } from "../familyHouseKeys";

const REFRESH_MS = 30_000;

// live pickup dashboard; refreshes itself while the tab is open
export default function useGetTransit(lodgeId: string) {
  return useQuery({
    queryKey: familyHouseKeys.transit(lodgeId),
    queryFn: () => LodgePickupService.getTransit(lodgeId),
    enabled: Boolean(lodgeId),
    refetchInterval: REFRESH_MS,
  });
}
