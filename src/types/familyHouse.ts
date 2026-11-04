// Family house + lodge types. Mirrors FAMILY_HOUSE_API.md (Part B1-B5).

export type Wing = "male" | "female";
export type BunkType = "lower" | "upper";
export type BedSlotStatus = "available" | "in_transit" | "occupied" | "held";
export type LodgeStatus = "draft" | "published" | "unpublished" | "archived";
export type LodgeAvailability = "open" | "closed";
export type InventoryMode = "dorm_bunk" | "room_based" | "hybrid";
export type HouseRuleLevel = "encouraged" | "strict" | "info";
export type RoomKind = "shared" | "self_contained" | "exco" | "guest";

export interface PageMeta {
  itemsPerPage: number;
  totalItems: number;
  currentPage: number;
  totalPages: number;
}

// the list envelope: { data: T[], meta, links }
export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
  links?: Record<string, string>;
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface FamilyHouse {
  id: string;
  name: string;
  fellowship: string | null;
  isActive: boolean;
  admin: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
  createdAt: string;
}

export interface AmenityPreset {
  code: string;
  label: string;
  description: string | null;
}

export interface LodgeMeta {
  amenityPresets: AmenityPreset[];
  wings: Wing[];
  bunkTypes: BunkType[];
  bedSlotStatuses: BedSlotStatus[];
  lodgeStatuses: LodgeStatus[];
  availabilities: LodgeAvailability[];
  bookingStatuses: string[];
  houseRuleLevels: HouseRuleLevel[];
}

export interface HouseRule {
  title: string;
  description?: string | null;
  enabled: boolean;
  value?: string | null;
  level: HouseRuleLevel;
}

export interface LodgeImage {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  label: string | null;
  isCover: boolean;
  position: number;
  sizeBytes: number;
}

export interface BedCounts {
  total: number;
  available: number;
  inTransit: number;
  occupied: number;
  held: number;
}

export interface BedSummary extends BedCounts {
  wings: Record<Wing, BedCounts>;
}

export type SetupStepKey =
  | "identity"
  | "bedSlots"
  | "photos"
  | "amenities"
  | "pickup";

export interface LodgeSetup {
  steps: Record<SetupStepKey, boolean>;
  completed: number;
  totalSteps: number;
  progressPercent: number;
  readyToPublish: boolean;
}

export interface TransitInfo {
  distanceKm?: number | null;
  etaMinutes?: number | null;
  trafficStatus?: string | null;
  checkpointStatus?: string | null;
  fuelStatus?: string | null;
  trackingUrl?: string | null;
}

export interface AssemblyGate {
  id: string;
  name: string;
  description: string | null;
  marshalName: string | null;
  marshalPhone: string | null;
  marshalWhatsappLink: string | null;
}

export type TripStatus =
  | "scheduled"
  | "boarding"
  | "in_transit"
  | "completed"
  | "cancelled";

export interface PickupBatch {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  capacity: number;
  seatsBooked: number;
  seatsLeft: number;
  vehicleNote: string | null;
  gate: { id: string; name: string } | null;
  vehicleName: string | null;
  driverName: string | null;
  driverPhone: string | null;
  status: TripStatus;
  departedAt: string | null;
  arrivedAt: string | null;
  tripMinutes: number | null;
  progressPercent: number;
  etaMinutesRemaining: number | null;
}

export interface LodgePickup {
  enabled: boolean;
  date: string | null;
  gates: AssemblyGate[];
  batches: PickupBatch[];
  logisticsLeadName: string | null;
  logisticsLeadPhone: string | null;
  transitInfo: TransitInfo | null;
}

export interface Amenity {
  code: string;
  label: string;
  description: string | null;
}

// the full lodge view (get, update, publish, unpublish, availability, pickup)
export interface Lodge {
  id: string;
  familyHouseId: string;
  slug: string;
  name: string;
  fellowship: string | null;
  address: string;
  landmark: string | null;
  stateName: string | null;
  lgaName: string | null;
  mapsUrl: string | null;
  latitude: number | null;
  longitude: number | null;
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
  publishedAt: string | null;
  coverImage: { url: string; thumbnailUrl: string | null } | null;
  amenities: Amenity[];
  houseRules: HouseRule[];
  images: LodgeImage[];
  beds: BedSummary;
  pickup: LodgePickup;
  setup: LodgeSetup;
  createdAt: string;
  updatedAt: string;
}

// one row of GET /family-house/lodges
export interface LodgeListItem {
  id: string;
  slug: string;
  name: string;
  fellowship: string | null;
  address: string;
  landmark: string | null;
  stateName: string | null;
  lgaName: string | null;
  coverImage: { url: string; thumbnailUrl: string | null } | null;
  amenities: string[];
  pricePerBed: number | null;
  status: LodgeStatus;
  availability: LodgeAvailability;
  hasPickup: boolean;
  inventoryMode: InventoryMode;
  bedSlotsEnabled: boolean;
  capacity: number | null;
  beds: { total: number; available: number };
  publishedAt: string | null;
}

export interface LodgeListParams extends ListParams {
  status?: LodgeStatus;
  availability?: LodgeAvailability;
}

// create + update body (create needs name and address; everything else optional)
export interface LodgePayload {
  name?: string;
  address?: string;
  fellowship?: string;
  landmark?: string;
  stateCode?: string;
  lgaName?: string;
  mapsUrl?: string;
  latitude?: number;
  longitude?: number;
  coordinatorName?: string;
  hotline?: string;
  whatsappNumber?: string;
  pricePerBed?: number;
  amenities?: string[];
  houseRules?: HouseRule[];
  inventoryMode?: InventoryMode;
  bedSlotsEnabled?: boolean;
  capacity?: number | null;
}

// ---------- bed slots ----------

export interface BedSlot {
  id: string;
  roomId: string | null;
  code: string;
  wing: Wing;
  bunkType: BunkType;
  locationNote: string | null;
  status: BedSlotStatus;
  occupantLabel: string | null;
}

export interface BedSlotsData {
  beds: BedSummary;
  slots: BedSlot[];
}

export interface CreateBedSlotPayload {
  wing: Wing;
  bunkType: BunkType;
  locationNote?: string;
  roomId?: string;
}

export interface UpdateBedSlotPayload {
  bunkType?: BunkType;
  locationNote?: string | null;
  status?: Exclude<BedSlotStatus, "in_transit">;
  occupantLabel?: string | null;
  roomId?: string | null;
}

export interface GenerateBedsPayload {
  maleCount: number;
  femaleCount: number;
}

// ---------- rooms + inventory ----------

export interface Room {
  id: string;
  code: string;
  name: string;
  description: string | null;
  kind: RoomKind;
  wing: Wing | null;
  features: string[];
  rentContribution: number | null;
  position: number;
}

export interface RoomPayload {
  name?: string;
  description?: string | null;
  kind?: RoomKind;
  wing?: Wing | null;
  features?: string[];
  rentContribution?: number | null;
}

export interface SlotOccupant {
  bookingId?: string;
  name: string;
  status?: string;
  documentsVerified?: boolean;
}

export interface InventorySlot extends BedSlot {
  occupant: SlotOccupant | null;
}

export interface InventoryRoom extends Room {
  summary: BedCounts;
  slots: InventorySlot[];
}

export interface UnassignedCorper {
  bookingId: string;
  fullName: string;
  gender: Wing;
  callUpNumber: string;
  status: string;
  registeredAt: string;
}

export interface InventoryBoard {
  mode: InventoryMode;
  bedSlotsEnabled: boolean;
  stats: {
    totalCapacity: number;
    roomCount: number;
    occupiedAndReserved: number;
    fillRatePercent: number;
    available: number;
    held: number;
  };
  rooms: InventoryRoom[];
  looseSlots: InventorySlot[];
  unassigned: UnassignedCorper[];
}

export interface AutoAssignResult {
  assigned: number;
  stillWaiting: number;
}
