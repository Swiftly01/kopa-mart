import type { CorperLodgeParams, MyBookingParams } from "@/types/corperLodge";
import type { Wing } from "@/types/familyHouse";

// everything a corper reads or changes; one invalidate of `all` refreshes beds, lodges and bookings
export const corperLodgeKeys = {
  all: ["corper-lodge"] as const,
  browse: (params?: CorperLodgeParams) => [...corperLodgeKeys.all, "browse", params ?? {}] as const,
  lodge: (lodgeId: string) => [...corperLodgeKeys.all, "lodge", lodgeId] as const,
  freeBeds: (lodgeId: string, gender?: Wing) =>
    [...corperLodgeKeys.lodge(lodgeId), "beds", gender ?? "any"] as const,
  bookingsAll: () => [...corperLodgeKeys.all, "bookings"] as const,
  myBookings: (params?: MyBookingParams) =>
    [...corperLodgeKeys.bookingsAll(), "list", params ?? {}] as const,
  myBooking: (bookingId: string) => [...corperLodgeKeys.bookingsAll(), "detail", bookingId] as const,
};
