import type { LodgeListParams } from "@/types/familyHouse";
import type { BookingListParams } from "@/types/familyHouseBooking";

// everything of one lodge lives under lodge(id), so invalidating
// lodgeScope(id) refreshes its detail, beds, inventory and transit together
export const familyHouseKeys = {
  all: ["family-house"] as const,
  house: () => [...familyHouseKeys.all, "me"] as const,
  meta: () => [...familyHouseKeys.all, "meta"] as const,
  lodges: (params?: LodgeListParams) =>
    [...familyHouseKeys.all, "lodges", params ?? {}] as const,
  lodgesAll: () => [...familyHouseKeys.all, "lodges"] as const,
  lodgeScope: (lodgeId: string) =>
    [...familyHouseKeys.all, "lodge", lodgeId] as const,
  lodge: (lodgeId: string) =>
    [...familyHouseKeys.lodgeScope(lodgeId), "detail"] as const,
  bedSlots: (lodgeId: string) =>
    [...familyHouseKeys.lodgeScope(lodgeId), "bed-slots"] as const,
  rooms: (lodgeId: string) =>
    [...familyHouseKeys.lodgeScope(lodgeId), "rooms"] as const,
  inventory: (lodgeId: string) =>
    [...familyHouseKeys.lodgeScope(lodgeId), "inventory"] as const,
  transit: (lodgeId: string) =>
    [...familyHouseKeys.lodgeScope(lodgeId), "transit"] as const,
  bookingsAll: () => [...familyHouseKeys.all, "bookings"] as const,
  bookings: (params: BookingListParams) =>
    [...familyHouseKeys.bookingsAll(), "list", params] as const,
  bookingSummary: (lodgeId: string) =>
    [...familyHouseKeys.bookingsAll(), "summary", lodgeId] as const,
  booking: (bookingId: string) =>
    [...familyHouseKeys.bookingsAll(), "detail", bookingId] as const,
};
