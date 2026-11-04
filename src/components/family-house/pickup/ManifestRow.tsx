import { cn } from "@/lib/utils/utils";
import type { Booking } from "@/types/familyHouseBooking";
import { BookingStatusBadge, TransitBadge } from "../bookings/BookingStatusBadges";
import CorperAvatar from "../bookings/CorperAvatar";
import TransitActions from "./TransitActions";

// one corper on the passenger manifest: who, which trip, where, quick action
export default function ManifestRow({
  booking,
  active,
  onOpen,
}: {
  booking: Booking;
  active: boolean;
  onOpen: () => void;
}) {
  const { pickup, bedSlot } = booking;
  return (
    <div
      className={cn(
        "p-3 border rounded-xl bg-card space-y-2 md:space-y-0 md:grid md:grid-cols-[2fr_1.3fr_1.3fr_1fr_auto] md:items-center md:gap-3",
        active && "border-primary bg-primary/5",
      )}
    >
      <button type="button" onClick={onOpen} className="flex items-center min-w-0 gap-3 text-left">
        <CorperAvatar name={booking.fullName} url={booking.profilePictureUrl} className="size-9" />
        <span className="min-w-0">
          <span className="block text-sm font-medium truncate">{booking.fullName}</span>
          <span className="block text-[11px] text-muted-foreground truncate">{booking.callUpNumber} · {booking.whatsappPhone}</span>
        </span>
      </button>
      <p className="text-xs">
        <span className="text-muted-foreground md:hidden">Luggage: </span>
        {booking.luggageNote || <span className="text-muted-foreground">Not stated</span>}
      </p>
      <p className="text-xs">
        {bedSlot ? `${bedSlot.room?.name ?? bedSlot.wing} · ${bedSlot.code}` : "No bed yet"}
        <span className="block text-[11px] text-muted-foreground">
          {pickup?.batch?.label}{pickup?.gate ? ` · ${pickup.gate.name}` : ""}
        </span>
      </p>
      <div className="flex flex-wrap gap-1">
        <TransitBadge booking={booking} />
        {booking.status !== "confirmed" && booking.status !== "checked_in" && <BookingStatusBadge booking={booking} />}
      </div>
      <TransitActions booking={booking} />
    </div>
  );
}
