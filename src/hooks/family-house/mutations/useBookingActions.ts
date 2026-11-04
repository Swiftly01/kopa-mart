import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LodgeBookingService } from "@/services/family-house/lodgeBookingService";
import type {
  BroadcastPayload,
  ManualEntryPayload,
  TransitStatus,
} from "@/types/familyHouseBooking";
import { familyHouseKeys } from "../familyHouseKeys";

// everything the desk can do to a booking. A booking touches the roster, the
// stat tiles, the beds and the transit numbers, so the whole family-house cache
// is refreshed after each action.
export default function useBookingActions() {
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: familyHouseKeys.all });

  const confirm = useMutation({
    mutationFn: LodgeBookingService.confirm,
    onSuccess: refresh,
  });
  const reject = useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason: string }) =>
      LodgeBookingService.reject(bookingId, reason),
    onSuccess: refresh,
  });
  const checkIn = useMutation({
    mutationFn: LodgeBookingService.checkIn,
    onSuccess: refresh,
  });
  const verifyDocuments = useMutation({
    mutationFn: LodgeBookingService.verifyDocuments,
    onSuccess: refresh,
  });
  const assignBed = useMutation({
    mutationFn: ({ bookingId, bedSlotId }: { bookingId: string; bedSlotId: string }) =>
      LodgeBookingService.assignBed(bookingId, bedSlotId),
    onSuccess: refresh,
  });
  const setTransit = useMutation({
    mutationFn: ({
      bookingId,
      status,
    }: {
      bookingId: string;
      status: Exclude<TransitStatus, "awaiting">;
    }) => LodgeBookingService.setTransit(bookingId, status),
    onSuccess: refresh,
  });
  const createManual = useMutation({
    mutationFn: (payload: ManualEntryPayload) =>
      LodgeBookingService.createManual(payload),
    onSuccess: refresh,
  });
  const broadcast = useMutation({
    mutationFn: (payload: BroadcastPayload) => LodgeBookingService.broadcast(payload),
  });

  return {
    confirm,
    reject,
    checkIn,
    verifyDocuments,
    assignBed,
    setTransit,
    createManual,
    broadcast,
  };
}
