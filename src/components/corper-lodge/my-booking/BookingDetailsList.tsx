import { LIGHTS_OUT_OPTIONS, MORNING_OPTIONS } from "@/constant/familyHouse";
import type { Booking } from "@/types/familyHouseBooking";

const labelOf = (options: { value: string; label: string }[], value: string | null) =>
  options.find((o) => o.value === value)?.label ?? value;

// everything the corper submitted, read-only
export default function BookingDetailsList({ booking }: { booking: Booking }) {
  const kin = booking.nextOfKin;
  const rows: [string, string | null | undefined][] = [
    ["Full name", booking.fullName],
    ["Call-up number", booking.callUpNumber],
    ["WhatsApp / phone", booking.whatsappPhone],
    ["Gender", booking.gender === "male" ? "Male (male wing)" : "Female (female wing)"],
    ["Lights-out", labelOf(LIGHTS_OUT_OPTIONS, booking.lightsOutRoutine)],
    ["Morning routine", labelOf(MORNING_OPTIONS, booking.morningRoutine)],
    ["Luggage", booking.luggageNote],
    ["Welfare need", booking.welfareNeed],
    ["Next of kin", kin ? [kin.name, kin.relation, kin.phone].filter(Boolean).join(" · ") : null],
  ];
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[10px] text-muted-foreground">{label}</dt>
          <dd className="text-xs font-medium">{value || "Not provided"}</dd>
        </div>
      ))}
    </dl>
  );
}
