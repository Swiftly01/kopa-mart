import type {
  BedSlotStatus,
  LodgeAvailability,
  LodgeStatus,
  TripStatus,
} from "@/types/familyHouse";
import type { ApplicationStatus } from "@/types/familyHouseApplication";
import type {
  BookingStatus,
  DocumentsStatus,
  TransitStatus,
} from "@/types/familyHouseBooking";

// one place for how every family-house status is named and coloured
// (same idea as lib/post-ad/adStatus.ts)
interface StatusStyle {
  label: string;
  className: string;
}

export const LODGE_STATUS: Record<LodgeStatus, StatusStyle> = {
  draft: { label: "Draft", className: "bg-secondary text-secondary-foreground" },
  published: { label: "Live & Published", className: "bg-success/15 text-success" },
  unpublished: { label: "Unpublished", className: "bg-warning/15 text-warning" },
  archived: { label: "Archived", className: "bg-muted text-muted-foreground" },
};

export const AVAILABILITY: Record<LodgeAvailability, StatusStyle> = {
  open: { label: "Bookings open", className: "bg-success/15 text-success" },
  closed: { label: "Bookings closed", className: "bg-destructive/15 text-destructive" },
};

export const BOOKING_STATUS: Record<BookingStatus, StatusStyle> = {
  pending: { label: "Pending", className: "bg-warning/15 text-warning" },
  confirmed: { label: "Confirmed", className: "bg-primary/15 text-primary" },
  checked_in: { label: "Admitted", className: "bg-success/15 text-success" },
  rejected: { label: "Rejected", className: "bg-destructive/15 text-destructive" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
};

export const APPLICATION_STATUS: Record<ApplicationStatus, StatusStyle> = {
  pending: { label: "Pending review", className: "bg-warning/15 text-warning" },
  approved: { label: "Approved", className: "bg-success/15 text-success" },
  rejected: { label: "Rejected", className: "bg-destructive/15 text-destructive" },
};

// a house switched off blocks its admin and hides its lodges from corpers
export const HOUSE_ACTIVITY: Record<"active" | "inactive", StatusStyle> = {
  active: { label: "Active", className: "bg-success/15 text-success" },
  inactive: { label: "Inactive", className: "bg-muted text-muted-foreground" },
};

export const DOCUMENTS_STATUS: Record<DocumentsStatus, StatusStyle> = {
  missing: { label: "Missing", className: "bg-destructive/15 text-destructive" },
  pending: { label: "To verify", className: "bg-warning/15 text-warning" },
  verified: { label: "Verified", className: "bg-success/15 text-success" },
};

export const TRANSIT_STATUS: Record<TransitStatus, StatusStyle> = {
  awaiting: { label: "Awaiting", className: "bg-secondary text-secondary-foreground" },
  at_gate: { label: "At gate", className: "bg-warning/15 text-warning" },
  boarded: { label: "On bus", className: "bg-primary/15 text-primary" },
  arrived: { label: "Arrived", className: "bg-success/15 text-success" },
};

export const TRIP_STATUS: Record<TripStatus, StatusStyle> = {
  scheduled: { label: "Scheduled", className: "bg-secondary text-secondary-foreground" },
  boarding: { label: "Boarding", className: "bg-warning/15 text-warning" },
  in_transit: { label: "In transit", className: "bg-primary/15 text-primary" },
  completed: { label: "Completed", className: "bg-success/15 text-success" },
  cancelled: { label: "Cancelled", className: "bg-destructive/15 text-destructive" },
};

// bed grid cell colours
export const BED_STATUS: Record<
  BedSlotStatus,
  StatusStyle & { cell: string }
> = {
  available: {
    label: "Available",
    className: "bg-success/15 text-success",
    cell: "border-success/30 bg-success/5",
  },
  in_transit: {
    label: "In transit",
    className: "bg-warning/15 text-warning",
    cell: "border-warning/40 bg-warning/10",
  },
  occupied: {
    label: "Occupied",
    className: "bg-muted text-muted-foreground",
    cell: "border-border bg-muted/50",
  },
  held: {
    label: "Held",
    className: "bg-destructive/10 text-destructive",
    cell: "border-destructive/30 bg-destructive/5",
  },
};

// the next step a trip can take, and the button text for it
export const NEXT_TRIP_STEP: Partial<
  Record<TripStatus, { status: TripStatus; label: string }>
> = {
  scheduled: { status: "boarding", label: "Start boarding" },
  boarding: { status: "in_transit", label: "Depart" },
  in_transit: { status: "completed", label: "Mark arrived" },
};

export const TRIP_CAN_CANCEL: TripStatus[] = ["scheduled", "boarding"];
