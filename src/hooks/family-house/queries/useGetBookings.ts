import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LodgeBookingService } from "@/services/family-house/lodgeBookingService";
import type { BookingListParams } from "@/types/familyHouseBooking";
import { familyHouseKeys } from "../familyHouseKeys";

// the corper roster (paginated, filterable)
export default function useGetBookings(params: BookingListParams) {
  return useQuery({
    queryKey: familyHouseKeys.bookings(params),
    queryFn: () => LodgeBookingService.getBookings(params),
    enabled: Boolean(params.lodgeId),
    placeholderData: keepPreviousData,
  });
}
