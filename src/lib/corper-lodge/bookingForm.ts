// Pure helpers that turn form values into request bodies and back. Unit-tested.
import { compact } from "@/lib/family-house/payloads";
import type { BookingDetails, CreateBookingInput, UpdateBookingPayload } from "@/types/corperLodge";
import type { Wing } from "@/types/familyHouse";
import type { Booking, BookingStatus } from "@/types/familyHouseBooking";

// every field is a string so inputs stay controlled; "" means not answered
export interface BookingFormValues {
  fullName: string;
  callUpNumber: string;
  whatsappPhone: string;
  gender: Wing;
  bedSlotId: string;
  lightsOutRoutine: string;
  morningRoutine: string;
  pickupBatchId: string;
  pickupGateId: string;
  luggageNote: string;
  welfareNeed: string;
  nextOfKinName: string;
  nextOfKinRelation: string;
  nextOfKinPhone: string;
}

export type BookingField = keyof BookingFormValues;

export const EMPTY_BOOKING_VALUES: BookingFormValues = {
  fullName: "",
  callUpNumber: "",
  whatsappPhone: "",
  gender: "male",
  bedSlotId: "",
  lightsOutRoutine: "",
  morningRoutine: "",
  pickupBatchId: "",
  pickupGateId: "",
  luggageNote: "",
  welfareNeed: "",
  nextOfKinName: "",
  nextOfKinRelation: "",
  nextOfKinPhone: "",
};

// the fields each wizard step owns, so a step validates only its own inputs
export const STEP_FIELDS: Record<2 | 3, BookingField[]> = {
  2: ["fullName", "callUpNumber", "whatsappPhone", "gender", "bedSlotId", "lightsOutRoutine", "morningRoutine"],
  3: ["pickupBatchId", "pickupGateId", "luggageNote", "welfareNeed", "nextOfKinName", "nextOfKinRelation", "nextOfKinPhone"],
};

// ---- status rules (mirror the API) ----

const ACTIVE: BookingStatus[] = ["pending", "confirmed", "checked_in"];
const EDITABLE: BookingStatus[] = ["pending", "confirmed"];

// identity and bed are fixed once the exco confirms
const LOCKED_WHEN_CONFIRMED: BookingField[] = ["fullName", "callUpNumber", "gender", "bedSlotId"];

export const isActiveBooking = (status: BookingStatus) => ACTIVE.includes(status);
export const canEditBooking = (status: BookingStatus) => EDITABLE.includes(status);
export const canCancelBooking = canEditBooking;

export const isFieldLocked = (status: BookingStatus, field: BookingField) =>
  status === "confirmed" && LOCKED_WHEN_CONFIRMED.includes(field);

// dorm and room lodges need a bed up front; hybrid lodges map it after arrival
export const isBedRequired = (lodge: { bedSlotsEnabled: boolean; inventoryMode: string }) =>
  lodge.bedSlotsEnabled && lodge.inventoryMode !== "hybrid";

// ---- booking -> form values ----

export const bookingToValues = (booking: Booking): BookingFormValues => ({
  fullName: booking.fullName,
  callUpNumber: booking.callUpNumber,
  whatsappPhone: booking.whatsappPhone,
  gender: booking.gender,
  bedSlotId: booking.bedSlot?.id ?? "",
  lightsOutRoutine: booking.lightsOutRoutine ?? "",
  morningRoutine: booking.morningRoutine ?? "",
  pickupBatchId: booking.pickup?.batch?.id ?? "",
  pickupGateId: booking.pickup?.gate?.id ?? "",
  luggageNote: booking.luggageNote ?? "",
  welfareNeed: booking.welfareNeed ?? "",
  nextOfKinName: booking.nextOfKin?.name ?? "",
  nextOfKinRelation: booking.nextOfKin?.relation ?? "",
  nextOfKinPhone: booking.nextOfKin?.phone ?? "",
});

// ---- form values -> requests ----

// create: unanswered fields are left out, the API treats missing as "not provided"
export const toDetails = (values: BookingFormValues): BookingDetails =>
  compact({ ...values }) as unknown as BookingDetails;

export function toBookingFormData({ details, passcodeToken, documents }: CreateBookingInput): FormData {
  const body = new FormData();
  Object.entries(details).forEach(([key, value]) => {
    if (value !== undefined && value !== "") body.append(key, String(value));
  });
  body.append("passcodeToken", passcodeToken);
  body.append("agreedToRules", "true");
  documents.forEach((file) => body.append("documents", file));
  return body;
}

const REQUIRED: BookingField[] = ["fullName", "callUpNumber", "whatsappPhone", "gender"];

const normalise = (field: BookingField, value: string) =>
  field === "callUpNumber" ? value.trim().toUpperCase() : value.trim();

// update: only what changed; emptied optional fields become null, locked fields are skipped
export function toUpdatePayload(
  values: BookingFormValues,
  original: BookingFormValues,
  status: BookingStatus,
): UpdateBookingPayload {
  const payload: Record<string, string | null> = {};
  (Object.keys(values) as BookingField[]).forEach((field) => {
    if (isFieldLocked(status, field)) return;
    const next = normalise(field, values[field]);
    if (next === normalise(field, original[field])) return;
    // a bed cannot be cleared, only moved
    if (field === "bedSlotId" && next === "") return;
    if (next === "" && !REQUIRED.includes(field)) payload[field] = null;
    else if (next !== "") payload[field] = next;
  });
  return payload as UpdateBookingPayload;
}
