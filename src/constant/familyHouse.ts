import type { HouseRule, SetupStepKey } from "@/types/familyHouse";

// the five setup wizard steps, in order; `key` matches lodge.setup.steps
export const SETUP_STEPS: {
  step: number;
  key: SetupStepKey;
  title: string;
  short: string;
}[] = [
  { step: 1, key: "identity", title: "Identity & Address", short: "Identity" },
  { step: 2, key: "bedSlots", title: "Bed Slots Matrix", short: "Bed slots" },
  { step: 3, key: "photos", title: "Verified Photos", short: "Photos" },
  { step: 4, key: "amenities", title: "Amenities & Rules", short: "Amenities" },
  { step: 5, key: "pickup", title: "Camp Bus Transit", short: "Transit" },
];

// limits enforced by the API; checked on the client for quick feedback
export const LODGE_LIMITS = {
  minPhotos: 5,
  maxPhotos: 8,
  maxPhotoMb: 10,
  photoFormats: ["jpg", "jpeg", "png", "heic", "webp"],
  maxAmenities: 30,
  maxRules: 20,
  maxGates: 10,
  maxBatches: 10,
  maxSlots: 500,
} as const;

export const FELLOWSHIP_OPTIONS = [
  "NCCF",
  "CCF",
  "MCAN",
  "NACOMYO",
  "Other",
] as const;

export const INVENTORY_MODES = [
  {
    value: "dorm_bunk",
    title: "Dorm Bunk Slots",
    hint: "Strict upper / lower bunk allocation with gender wing segregation.",
    tag: "Standard high-capacity layout",
  },
  {
    value: "room_based",
    title: "Room-Based Inventory",
    hint: "Manage distinct rooms: exco suite, shared rooms, guest rooms.",
    tag: "Family house / rented flats",
  },
  {
    value: "hybrid",
    title: "Hybrid & Open Hall",
    hint: "For houses not yet partitioned. Assign beds after arrival.",
    tag: "Flexible post-arrival mapping",
  },
] as const;

export const LIGHTS_OUT_OPTIONS = [
  { value: "standard_2230", label: "Standard: 10:30 PM (desk lamps allowed)" },
  { value: "early_2100", label: "Early: 9:00 PM" },
  { value: "late_2330", label: "Late: 11:30 PM" },
];

export const MORNING_OPTIONS = [
  { value: "wake_0530_devotion", label: "5:30 AM wake-up & devotion" },
  { value: "wake_0600", label: "6:00 AM wake-up" },
  { value: "wake_0700", label: "7:00 AM wake-up" },
];

// one-tap starting points for the house rules editor (from the design)
export const RULE_SUGGESTIONS: HouseRule[] = [
  {
    title: "Morning Fellowship Devotion",
    description: "Daily shared prayer and Scripture word for the day.",
    enabled: true,
    value: "06:00 AM - 06:45 AM",
    level: "encouraged",
  },
  {
    title: "Night Curfew & Compound Lock",
    description: "Gate lock security deadline for all corpers.",
    enabled: true,
    value: "09:00 PM Prompt",
    level: "strict",
  },
  {
    title: "Visitors",
    description: "No external visitors in sleeping dormitories.",
    enabled: true,
    value: "Lounge closes 7:30 PM",
    level: "strict",
  },
  {
    title: "Sanitation Roster",
    description: "Roster-based weekend compound sanitation participation.",
    enabled: true,
    value: "Weekends",
    level: "info",
  },
];
