import { z } from "zod";
import { isEndAfterStart } from "@/lib/family-house/time";

// the API strips spaces, dashes and brackets, then expects 10-15 digits
const PHONE = /^\+?\d{10,15}$/;
const stripPhone = (v: string) => v.replace(/[\s\-()]/g, "");

export const phone = (required = false) =>
  z
    .string()
    .trim()
    .refine((v) => (v === "" ? !required : PHONE.test(stripPhone(v))), {
      message: "Enter a valid phone number e.g. 0803 456 7891",
    });

export const optionalText = (max: number) =>
  z.string().trim().max(max, `At most ${max} characters`);

// ---- lodge ----

export const newLodgeSchema = z.object({
  name: z.string().trim().min(5, "At least 5 characters").max(150),
  address: z.string().trim().min(10, "At least 10 characters").max(500),
});
export type NewLodgeValues = z.infer<typeof newLodgeSchema>;

export const identitySchema = z.object({
  name: z.string().trim().min(5, "At least 5 characters").max(150),
  fellowship: optionalText(100),
  address: z.string().trim().min(10, "At least 10 characters").max(500),
  stateCode: z.string(),
  lgaName: z.string(),
  coordinatorName: z
    .string()
    .trim()
    .refine((v) => v === "" || (v.length >= 2 && v.length <= 100), {
      message: "Between 2 and 100 characters",
    }),
  hotline: phone(),
  whatsappNumber: phone(),
  landmark: optionalText(200),
  mapsUrl: optionalText(1024),
  latitude: z.string().refine((v) => v === "" || Math.abs(Number(v)) <= 90, "Invalid latitude"),
  longitude: z.string().refine((v) => v === "" || Math.abs(Number(v)) <= 180, "Invalid longitude"),
  pricePerBed: z
    .string()
    .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 0), "Whole Naira only"),
}).refine((v) => (v.stateCode === "") === (v.lgaName === ""), {
  message: "Pick both a state and a local government",
  path: ["lgaName"],
});
export type IdentityValues = z.infer<typeof identitySchema>;

// ---- beds and rooms ----

export const bedSlotSchema = z.object({
  wing: z.enum(["male", "female"]),
  bunkType: z.enum(["lower", "upper"]),
  locationNote: optionalText(100),
  roomId: z.string(),
});
export type BedSlotValues = z.infer<typeof bedSlotSchema>;

const count = z.string().regex(/^\d{1,3}$/, "Whole number, 0 to 500").refine((v) => Number(v) <= 500, "At most 500");

export const generateBedsSchema = z.object({
  maleCount: count,
  femaleCount: count,
}).refine((v) => Number(v.maleCount) + Number(v.femaleCount) > 0, {
  message: "Add at least one bed",
  path: ["maleCount"],
});
export type GenerateBedsValues = z.infer<typeof generateBedsSchema>;

export const bedEditSchema = z.object({
  bunkType: z.enum(["lower", "upper"]),
  locationNote: optionalText(100),
  status: z.enum(["available", "occupied", "held"]),
  occupantLabel: optionalText(100),
});
export type BedEditValues = z.infer<typeof bedEditSchema>;

export const roomSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(100),
  description: optionalText(200),
  kind: z.enum(["shared", "self_contained", "exco", "guest"]),
  wing: z.enum(["", "male", "female"]),
  features: z.string().refine(
    (v) => {
      const list = v.split(",").map((f) => f.trim()).filter(Boolean);
      return list.length <= 12 && list.every((f) => f.length >= 2 && f.length <= 40);
    },
    "Up to 12 features, each 2-40 characters",
  ),
  rentContribution: z
    .string()
    .refine((v) => v === "" || /^\d+$/.test(v), "Whole Naira only"),
});
export type RoomValues = z.infer<typeof roomSchema>;

// ---- pickup ----

export const pickupSettingsSchema = z.object({
  pickupEnabled: z.boolean(),
  pickupDate: z.string(),
  logisticsLeadName: optionalText(100),
  logisticsLeadPhone: phone(),
  distanceKm: z.string().refine((v) => v === "" || Number(v) >= 0, "Invalid distance"),
  etaMinutes: z.string().refine((v) => v === "" || /^\d+$/.test(v), "Whole minutes"),
  trafficStatus: optionalText(100),
  checkpointStatus: optionalText(100),
  fuelStatus: optionalText(100),
  trackingUrl: optionalText(500),
});
export type PickupSettingsValues = z.infer<typeof pickupSettingsSchema>;

export const gateSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(100),
  description: optionalText(200),
  marshalName: optionalText(100),
  marshalPhone: phone(),
});
export type GateValues = z.infer<typeof gateSchema>;

export const batchSchema = z
  .object({
    label: z.string().trim().min(2, "At least 2 characters").max(40),
    startTime: z.string().min(1, "Pick a start time"),
    endTime: z.string().min(1, "Pick an end time"),
    capacity: z
      .string()
      .regex(/^\d+$/, "Whole number")
      .refine((v) => Number(v) >= 1 && Number(v) <= 100, "Between 1 and 100"),
    gateId: z.string(),
    vehicleName: optionalText(100),
    driverName: optionalText(100),
    driverPhone: phone(),
    tripMinutes: z.string().refine(
      (v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 600),
      "1 to 600 minutes",
    ),
    vehicleNote: optionalText(200),
  })
  .refine((v) => !v.startTime || !v.endTime || isEndAfterStart(v.startTime, v.endTime), {
    message: "End time must be after start time",
    path: ["endTime"],
  });
export type BatchValues = z.infer<typeof batchSchema>;

export const alertSchema = z.object({
  message: z.string().trim().min(3, "Write a short message").max(300),
});

// ---- bookings ----

export const rejectSchema = z.object({
  reason: z.string().trim().min(5, "At least 5 characters").max(300),
});

export const broadcastSchema = z.object({
  message: z.string().trim().min(3, "Write a message").max(500),
  status: z.string(),
  pickupBatchId: z.string(),
  sms: z.boolean(),
  email: z.boolean(),
  push: z.boolean(),
});
export type BroadcastValues = z.infer<typeof broadcastSchema>;

export const manualEntrySchema = z.object({
  fullName: z.string().trim().min(3, "At least 3 characters").max(120),
  callUpNumber: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9/-]{6,40}$/, "Letters, digits, / and - only (6-40)"),
  whatsappPhone: phone(true),
  gender: z.enum(["male", "female"]),
  bedSlotId: z.string(),
  pickupBatchId: z.string(),
  pickupGateId: z.string(),
  lightsOutRoutine: z.string(),
  morningRoutine: z.string(),
  luggageNote: optionalText(100),
  welfareNeed: optionalText(100),
  nextOfKinName: optionalText(100),
  nextOfKinRelation: optionalText(40),
  nextOfKinPhone: phone(),
});
export type ManualEntryValues = z.infer<typeof manualEntrySchema>;
