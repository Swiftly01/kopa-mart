import { Bed, Bus, FileCheck2 } from "lucide-react";
import { formatTime } from "@/lib/family-house/time";
import { cn } from "@/lib/utils/utils";
import type { Booking } from "@/types/familyHouseBooking";
import { BookingStatusBadge, DocumentsBadge } from "./BookingStatusBadges";
import CorperAvatar from "./CorperAvatar";

export const BOOKING_GRID = "md:grid md:grid-cols-[2.2fr_1.4fr_1.5fr_1fr_1fr] md:items-center md:gap-3";

// one corper. A card on phones; a table row (see BookingTableHead) from tablet up.
export default function BookingRow({
  booking,
  active,
  onOpen,
}: {
  booking: Booking;
  active: boolean;
  onOpen: () => void;
}) {
  const { bedSlot, pickup } = booking;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "w-full p-3 text-left border rounded-xl bg-card transition-colors hover:border-primary/40",
        BOOKING_GRID,
        active && "border-primary bg-primary/5",
      )}
    >
      <span className="flex items-center gap-3 min-w-0">
        <CorperAvatar name={booking.fullName} url={booking.profilePictureUrl} />
        <span className="min-w-0">
          <span className="block text-sm font-medium truncate">{booking.fullName}</span>
          <span className="block text-[11px] text-muted-foreground truncate">
            {booking.callUpNumber} · {booking.whatsappPhone}
          </span>
        </span>
        <span className="ml-auto md:hidden">
          <BookingStatusBadge booking={booking} />
        </span>
      </span>

      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs md:mt-0 md:block">
        <span className="flex items-center gap-1">
          <Bed className="size-3 text-muted-foreground md:hidden" />
          {bedSlot ? (
            <>
              <span className="font-medium">{bedSlot.room?.name ?? `${bedSlot.wing} wing`}</span>
              <span className="text-muted-foreground"> · {bedSlot.code} {bedSlot.bunkType}</span>
            </>
          ) : (
            <span className="text-muted-foreground">Unassigned</span>
          )}
        </span>
      </span>

      <span className="hidden font-mono text-[11px] md:block">{booking.passcode}</span>

      <span className="flex items-center gap-1 mt-1 text-xs md:mt-0">
        <Bus className="size-3 text-muted-foreground md:hidden" />
        {pickup?.batch ? (
          <span>
            {pickup.batch.label.split(" ").slice(0, 2).join(" ")}{" "}
            <span className="text-muted-foreground">({formatTime(pickup.batch.startTime)})</span>
          </span>
        ) : (
          <span className="text-muted-foreground">Self-arrival</span>
        )}
      </span>

      <span className="flex items-center justify-between gap-2 mt-2 md:mt-0 md:justify-start">
        <span className="flex items-center gap-1 md:hidden text-[11px] text-muted-foreground">
          <FileCheck2 className="size-3" /> Documents
        </span>
        <span className="flex flex-col items-start gap-1">
          <DocumentsBadge booking={booking} />
          <span className="hidden md:block">
            <BookingStatusBadge booking={booking} />
          </span>
        </span>
      </span>
    </button>
  );
}

export function BookingTableHead() {
  return (
    <div className={cn("hidden px-3 text-[10px] font-semibold uppercase text-muted-foreground", BOOKING_GRID)}>
      <span>Corper</span>
      <span>Room / slot</span>
      <span>Passcode</span>
      <span>Pickup</span>
      <span>Docs / status</span>
    </div>
  );
}
