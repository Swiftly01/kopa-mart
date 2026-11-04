import { Bus, BedDouble, KeyRound, MapPin } from "lucide-react";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import { BOOKING_STATUS } from "@/lib/family-house/statusStyles";
import { formatTimeRange } from "@/lib/family-house/time";
import type { Booking } from "@/types/familyHouseBooking";

const STATUS_NOTE: Record<Booking["status"], string> = {
  pending: "Waiting for the house exco to confirm your bed. You can still edit or cancel.",
  confirmed: "Confirmed. Show your passcode on arrival. You can update contact and pickup details.",
  checked_in: "You have been admitted to the lodge.",
  rejected: "The exco declined this request. You may apply to a lodge again.",
  cancelled: "This booking was cancelled. You may apply to a lodge again.",
};

// the headline of a booking: status, passcode, lodge, bed and pickup at a glance
export default function BookingOverview({ booking }: { booking: Booking }) {
  const { bedSlot, pickup } = booking;
  const facts = [
    { icon: MapPin, label: "Lodge", value: booking.lodge.name },
    {
      icon: BedDouble,
      label: "Bed",
      value: bedSlot ? `${bedSlot.bunkType === "lower" ? "Lower" : "Upper"} Bunk #${bedSlot.code}${bedSlot.room ? ` · ${bedSlot.room.name}` : ""}` : "Assigned after arrival",
    },
    {
      icon: Bus,
      label: "Camp pickup",
      value: pickup?.batch
        ? `${pickup.gate?.name ?? "Trip default"} · ${formatTimeRange(pickup.batch.startTime, pickup.batch.endTime)}`
        : "Self-arrival",
    },
  ];

  return (
    <section className="p-4 space-y-4 card-listing !transform-none">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">Admission passcode</p>
          <p className="flex items-center gap-1.5 font-mono text-lg font-bold tracking-wider break-all text-primary">
            <KeyRound className="size-4 shrink-0" /> {booking.passcode}
          </p>
        </div>
        <StatusBadge style={BOOKING_STATUS[booking.status]} />
      </div>
      <p className="text-xs text-muted-foreground">{STATUS_NOTE[booking.status]}</p>
      {booking.status === "rejected" && booking.rejectionReason && (
        <p className="p-3 text-xs rounded-lg bg-destructive/10 text-destructive">Reason: {booking.rejectionReason}</p>
      )}
      <dl className="grid gap-3 sm:grid-cols-3">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2">
            <Icon className="mt-0.5 size-4 text-primary shrink-0" />
            <div className="min-w-0">
              <dt className="text-[10px] text-muted-foreground">{label}</dt>
              <dd className="text-xs font-semibold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
