import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { MyBookingService } from "@/services/family-house/myBookingService";
import type { MyBookingParams } from "@/types/corperLodge";
import { corperLodgeKeys } from "../corperLodgeKeys";

// the signed-in corper's bookings, newest first
export default function useGetMyBookings(params: MyBookingParams = {}) {
  return useQuery({
    queryKey: corperLodgeKeys.myBookings(params),
    queryFn: () => MyBookingService.list(params),
    placeholderData: keepPreviousData,
  });
}
