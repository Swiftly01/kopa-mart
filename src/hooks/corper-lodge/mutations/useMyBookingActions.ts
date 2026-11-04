import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MyBookingService } from "@/services/family-house/myBookingService";
import type { CreateBookingInput, UpdateBookingPayload } from "@/types/corperLodge";
import type { Booking } from "@/types/familyHouseBooking";
import { corperLodgeKeys } from "../corperLodgeKeys";

// everything a corper can do to their booking. Each reply is the fresh booking, so it is
// cached directly; beds and lodge numbers move too, so the whole corper cache is refreshed.
export default function useMyBookingActions() {
  const queryClient = useQueryClient();
  const settle = (booking: Booking) => {
    queryClient.setQueryData(corperLodgeKeys.myBooking(booking.id), booking);
    return queryClient.invalidateQueries({ queryKey: corperLodgeKeys.all });
  };

  const create = useMutation({
    mutationFn: ({ lodgeId, input }: { lodgeId: string; input: CreateBookingInput }) =>
      MyBookingService.create(lodgeId, input),
    onSuccess: settle,
  });
  const update = useMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload: UpdateBookingPayload }) =>
      MyBookingService.update(bookingId, payload),
    onSuccess: settle,
  });
  const addDocuments = useMutation({
    mutationFn: ({ bookingId, files }: { bookingId: string; files: File[] }) =>
      MyBookingService.addDocuments(bookingId, files),
    onSuccess: settle,
  });
  const removeDocument = useMutation({
    mutationFn: ({ bookingId, documentId }: { bookingId: string; documentId: string }) =>
      MyBookingService.removeDocument(bookingId, documentId),
    onSuccess: settle,
  });
  const cancel = useMutation({ mutationFn: MyBookingService.cancel, onSuccess: settle });

  return { create, update, addDocuments, removeDocument, cancel };
}
