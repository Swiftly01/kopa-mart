import { useQuery } from "@tanstack/react-query";
import { LodgeBookingService } from "@/services/family-house/lodgeBookingService";
import { familyHouseKeys } from "../familyHouseKeys";

// one booking (the inspection dossier); works for deep links too
export default function useGetBooking(bookingId: string | null) {
  return useQuery({
    queryKey: familyHouseKeys.booking(bookingId ?? ""),
    queryFn: () => LodgeBookingService.getBooking(bookingId as string),
    enabled: Boolean(bookingId),
  });
}
