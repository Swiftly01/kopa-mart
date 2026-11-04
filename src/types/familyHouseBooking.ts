// Booking + verification desk types. Mirrors FAMILY_HOUSE_API.md (Part B8).
import type { BunkType, Wing } from "./familyHouse";
import type { TripStatus } from "./familyHouse";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "rejected"
  | "cancelled";
export type TransitStatus = "awaiting" | "at_gate" | "boarded" | "arrived";
export type DocumentsStatus = "missing" | "pending" | "verified";

export interface BookingDocument {
  id: string;
  url: string;
  fileName: string;
  format: string;
  sizeBytes: number;
}

export interface Booking {
  id: string;
  passcode: string;
  status: BookingStatus;
  source: "self" | "manual";
  fullName: string;
  callUpNumber: string;
  whatsappPhone: string;
  whatsappLink: string | null;
  profilePictureUrl: string | null;
  gender: Wing;
  lightsOutRoutine: string | null;
  morningRoutine: string | null;
  welfareNeed: string | null;
  luggageNote: string | null;
  nextOfKin: {
    name: string | null;
    relation: string | null;
    phone: string | null;
  } | null;
  rejectionReason: string | null;
  lodge: { id: string; name: string; slug: string; address: string };
  bedSlot: {
    id: string;
    code: string;
    wing: Wing;
    bunkType: BunkType;
    locationNote: string | null;
    room: { id: string; code: string; name: string } | null;
  } | null;
  pickup: {
    date: string | null;
    gate: { id: string; name: string } | null;
    batch: {
      id: string;
      label: string;
      startTime: string;
      endTime: string;
      status: TripStatus;
    } | null;
  } | null;
  transit: {
    status: TransitStatus;
    gateArrivedAt: string | null;
    boardedAt: string | null;
    arrivedAt: string | null;
  } | null;
  documentsStatus: DocumentsStatus;
  documentsVerifiedAt: string | null;
  documents: BookingDocument[];
  checkedInAt: string | null;
  createdAt: string;
}

export interface BookingListParams {
  lodgeId?: string;
  status?: BookingStatus;
  wing?: Wing | "unassigned";
  roomId?: string;
  pickupBatchId?: string;
  gateId?: string;
  transitStatus?: TransitStatus;
  hasPickup?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface DeskSummary {
  totalRegistrations: number;
  newInLast24h: number;
  confirmedAndAdmitted: number;
  checkedIn: number;
  gatePending: number;
  cancelledOrRejected: number;
  admissionRatePercent: number;
  capacity: { total: number; filled: number; fillRatePercent: number };
  demographics: {
    male: number;
    female: number;
    malePercent: number;
    femalePercent: number;
  };
  byStatus: Record<BookingStatus, number>;
  documentsAwaitingVerification: number;
  withoutBed: number;
}

export interface ManualEntryPayload {
  lodgeId: string;
  fullName: string;
  callUpNumber: string;
  whatsappPhone: string;
  gender: Wing;
  bedSlotId?: string;
  pickupBatchId?: string;
  pickupGateId?: string;
  lightsOutRoutine?: string;
  morningRoutine?: string;
  luggageNote?: string;
  welfareNeed?: string;
  nextOfKinName?: string;
  nextOfKinRelation?: string;
  nextOfKinPhone?: string;
}

export type BroadcastChannel = "sms" | "email" | "push";

export interface BroadcastPayload {
  lodgeId: string;
  message: string;
  status?: BookingStatus;
  pickupBatchId?: string;
  channels?: BroadcastChannel[];
}

export interface BroadcastResult {
  recipients: number;
  notified: number;
  withoutAccount: number;
}
