import { useQuery } from "@tanstack/react-query";
import { MyBookingService } from "@/services/family-house/myBookingService";
import { corperLodgeKeys } from "../corperLodgeKeys";

// one of my bookings; works for deep links too
export default function useGetMyBooking(bookingId: string | undefined) {
  return useQuery({
    queryKey: corperLodgeKeys.myBooking(bookingId ?? ""),
    queryFn: () => MyBookingService.get(bookingId as string),
    enabled: Boolean(bookingId),
  });
}
