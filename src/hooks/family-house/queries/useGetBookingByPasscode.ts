import { useQuery } from "@tanstack/react-query";
import { LodgeBookingService } from "@/services/family-house/lodgeBookingService";
import { familyHouseKeys } from "../familyHouseKeys";

// gate scanner: finds a booking by its admission passcode (404 = not in this house)
export default function useGetBookingByPasscode(passcode: string) {
  return useQuery({
    queryKey: [...familyHouseKeys.bookingsAll(), "passcode", passcode],
    queryFn: () => LodgeBookingService.getByPasscode(passcode),
    enabled: passcode.length > 0,
    retry: false,
  });
}
