import { useQuery } from "@tanstack/react-query";
import { LodgeBookingService } from "@/services/family-house/lodgeBookingService";
import { familyHouseKeys } from "../familyHouseKeys";

// the stat tiles on top of the verification desk
export default function useGetBookingSummary(lodgeId: string) {
  return useQuery({
    queryKey: familyHouseKeys.bookingSummary(lodgeId),
    queryFn: () => LodgeBookingService.getSummary(lodgeId),
    enabled: Boolean(lodgeId),
  });
}
