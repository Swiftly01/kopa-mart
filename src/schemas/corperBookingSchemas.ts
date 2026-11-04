import { z } from "zod";
import { optionalText, phone } from "./lodgeSchemas";

// one schema for the whole booking; each wizard step validates only its own fields
export const bookingFormSchema = z.object({
  fullName: z.string().trim().min(3, "At least 3 characters").max(120),
  callUpNumber: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9/-]{6,40}$/, "Letters, digits, / and - only (6-40)"),
  whatsappPhone: phone(true),
  gender: z.enum(["male", "female"]),
  bedSlotId: z.string(),
  lightsOutRoutine: z.string(),
  morningRoutine: z.string(),
  pickupBatchId: z.string(),
  pickupGateId: z.string(),
  luggageNote: optionalText(100),
  welfareNeed: optionalText(100),
  nextOfKinName: optionalText(100),
  nextOfKinRelation: optionalText(40),
  nextOfKinPhone: phone(),
});

// the last step is just the rules checkbox
export const agreementSchema = z.object({
  agreedToRules: z.literal(true, { errorMap: () => ({ message: "You must agree to the lodge rules" }) }),
});
