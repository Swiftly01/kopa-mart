import { BOOKING_STATUS, DOCUMENTS_STATUS, TRANSIT_STATUS } from "@/lib/family-house/statusStyles";
import type { Booking } from "@/types/familyHouseBooking";
import StatusBadge from "../common/StatusBadge";

export const BookingStatusBadge = ({ booking }: { booking: Booking }) => (
  <StatusBadge style={BOOKING_STATUS[booking.status]} />
);
export const DocumentsBadge = ({ booking }: { booking: Booking }) => (
  <StatusBadge style={DOCUMENTS_STATUS[booking.documentsStatus]} />
);
export const TransitBadge = ({ booking }: { booking: Booking }) =>
  booking.transit ? <StatusBadge style={TRANSIT_STATUS[booking.transit.status]} /> : null;
