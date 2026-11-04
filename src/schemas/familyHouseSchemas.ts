import { z } from "zod";
import { optionalText, phone, rejectSchema } from "./lodgeSchemas";

// Forms for the super admin: houses and application review (Part A / A2).
// Fields stay strings so they bind to inputs; lib/family-house/payloads turns
// them into request bodies.

const bothOrNeither = (v: { stateCode: string; lgaName: string }) =>
  (v.stateCode === "") === (v.lgaName === "");
const bothOrNeitherIssue = {
  message: "Pick both a state and a local government",
  path: ["lgaName"],
};

const optionalAddress = z
  .string()
  .trim()
  .refine((v) => v === "" || (v.length >= 10 && v.length <= 500), {
    message: "Between 10 and 500 characters",
  });

// ---- super admin: create / edit a house ----

const houseFields = {
  name: z.string().trim().min(1, "Enter the house name").max(150, "At most 150 characters"),
  fellowship: optionalText(100),
  address: optionalAddress,
  stateCode: z.string(),
  lgaName: z.string(),
  contactPhone: phone(),
  description: optionalText(500),
};

export const createHouseSchema = z
  .object({
    ...houseFields,
    adminUserId: z.string().min(1, "Choose the house admin"),
  })
  .refine(bothOrNeither, bothOrNeitherIssue);
export type CreateHouseValues = z.infer<typeof createHouseSchema>;

export const editHouseSchema = z
  .object({ ...houseFields, isActive: z.boolean() })
  .refine(bothOrNeither, bothOrNeitherIssue);
export type EditHouseValues = z.infer<typeof editHouseSchema>;

// ---- super admin: reject an application (5 to 300 characters) ----

export const rejectApplicationSchema = rejectSchema;
export type RejectApplicationValues = z.infer<typeof rejectApplicationSchema>;
