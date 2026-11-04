// Corper-facing lodge and booking types. Mirrors the `lodges` and `lodge-bookings` controllers.
import type {
  Amenity,
  BedSummary,
  HouseRule,
  InventoryMode,
  ListParams,
  LodgeAvailability,
  LodgeImage,
  LodgeListItem,
  LodgeStatus,
  PickupBatch,
  Wing,
} from "./familyHouse";
import type { BookingStatus } from "./familyHouseBooking";

// one row of GET /lodges
export type LodgeCard = LodgeListItem;

export interface PublicGate {
  id: string;
  name: string;
  description: string | null;
}

// a pickup trip as corpers see it (no driver details)
export type PublicBatch = Omit<PickupBatch, "driverName" | "driverPhone">;

// GET /lodges/:id
export interface LodgeDetail {
  id: string;
  slug: string;
  name: string;
  fellowship: string | null;
  address: string;
  landmark: string | null;
  stateName: string | null;
  lgaName: string | null;
  mapsUrl: string | null;
  coordinatorName: string | null;
  hotline: string | null;
  whatsappNumber: string | null;
  pricePerBed: number | null;
  status: LodgeStatus;
  availability: LodgeAvailability;
  inventoryMode: InventoryMode;
  bedSlotsEnabled: boolean;
  capacity: number | null;
  hasPickup: boolean;
  coverImage: { url: string; thumbnailUrl: string | null } | null;
  amenities: Amenity[];
  houseRules: HouseRule[];
  images: LodgeImage[];
  beds: BedSummary;
  pickup: {
    enabled: boolean;
    date: string | null;
    gates: PublicGate[];
    batches: PublicBatch[];
  };
}

export interface CorperLodgeParams extends ListParams {
  gender?: Wing;
  hasPickup?: boolean;
  stateCode?: string;
  maxPrice?: number;
}

export interface MyBookingParams {
  status?: BookingStatus;
  page?: number;
  limit?: number;
}

// POST /lodges/:id/bookings/passcode
export interface PasscodeTicket {
  passcode: string;
  token: string;
  expiresAt: string;
}

// the form fields of a booking, as the API takes them
export interface BookingDetails {
  fullName: string;
  callUpNumber: string;
  whatsappPhone: string;
  gender: Wing;
  bedSlotId?: string;
  lightsOutRoutine?: string;
  morningRoutine?: string;
  pickupBatchId?: string;
  pickupGateId?: string;
  luggageNote?: string;
  welfareNeed?: string;
  nextOfKinName?: string;
  nextOfKinRelation?: string;
  nextOfKinPhone?: string;
}

export interface CreateBookingInput {
  details: BookingDetails;
  passcodeToken: string;
  documents: File[];
}

// PATCH /lodge-bookings/:id: send only what changed, null clears an optional field
export type UpdateBookingPayload = Partial<
  Pick<BookingDetails, "fullName" | "callUpNumber" | "whatsappPhone" | "gender" | "bedSlotId">
> &
  Partial<
    Record<
      | "lightsOutRoutine"
      | "morningRoutine"
      | "pickupBatchId"
      | "pickupGateId"
      | "luggageNote"
      | "welfareNeed"
      | "nextOfKinName"
      | "nextOfKinRelation"
      | "nextOfKinPhone",
      string | null
    >
  >;
