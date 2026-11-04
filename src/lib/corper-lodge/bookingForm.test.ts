import { describe, expect, it } from "vitest";
import {
  EMPTY_BOOKING_VALUES,
  bookingToValues,
  canEditBooking,
  isBedRequired,
  isFieldLocked,
  toBookingFormData,
  toDetails,
  toUpdatePayload,
} from "./bookingForm";
import { checkDocuments } from "./documentRules";
import type { Booking } from "@/types/familyHouseBooking";

const base = {
  ...EMPTY_BOOKING_VALUES,
  fullName: "Samuel Adeyemi",
  callUpNumber: "OS/26A/0123",
  whatsappPhone: "08012345678",
  bedSlotId: "bed-1",
  luggageNote: "2 Boxes",
};

describe("status rules", () => {
  it("edits pending and confirmed only", () => {
    expect(canEditBooking("pending")).toBe(true);
    expect(canEditBooking("confirmed")).toBe(true);
    expect(canEditBooking("checked_in")).toBe(false);
    expect(canEditBooking("cancelled")).toBe(false);
  });

  it("locks identity and bed after confirmation", () => {
    expect(isFieldLocked("confirmed", "fullName")).toBe(true);
    expect(isFieldLocked("confirmed", "bedSlotId")).toBe(true);
    expect(isFieldLocked("confirmed", "whatsappPhone")).toBe(false);
    expect(isFieldLocked("pending", "fullName")).toBe(false);
  });

  it("needs a bed up front except for hybrid lodges", () => {
    expect(isBedRequired({ bedSlotsEnabled: true, inventoryMode: "dorm_bunk" })).toBe(true);
    expect(isBedRequired({ bedSlotsEnabled: true, inventoryMode: "hybrid" })).toBe(false);
    expect(isBedRequired({ bedSlotsEnabled: false, inventoryMode: "dorm_bunk" })).toBe(false);
  });
});

describe("toUpdatePayload", () => {
  it("sends nothing when nothing changed", () => {
    expect(toUpdatePayload(base, base, "pending")).toEqual({});
  });

  it("sends only changed fields and upper-cases nothing it did not touch", () => {
    const next = { ...base, whatsappPhone: "08099999999", callUpNumber: "os/26a/0123" };
    expect(toUpdatePayload(next, base, "pending")).toEqual({ whatsappPhone: "08099999999" });
  });

  it("clears emptied optional fields with null", () => {
    expect(toUpdatePayload({ ...base, luggageNote: "" }, base, "pending")).toEqual({ luggageNote: null });
  });

  it("never clears a required field or the bed", () => {
    const next = { ...base, fullName: "", bedSlotId: "" };
    expect(toUpdatePayload(next, base, "pending")).toEqual({});
  });

  it("skips locked fields once confirmed", () => {
    const next = { ...base, fullName: "Someone Else", bedSlotId: "bed-2", welfareNeed: "Asthma" };
    expect(toUpdatePayload(next, base, "confirmed")).toEqual({ welfareNeed: "Asthma" });
  });
});

describe("create payloads", () => {
  it("drops unanswered fields", () => {
    expect(toDetails(base)).toEqual({
      fullName: "Samuel Adeyemi",
      callUpNumber: "OS/26A/0123",
      whatsappPhone: "08012345678",
      gender: "male",
      bedSlotId: "bed-1",
      luggageNote: "2 Boxes",
    });
  });

  it("builds multipart with the token, the rules flag and the files", () => {
    const file = new File(["x"], "letter.pdf", { type: "application/pdf" });
    const body = toBookingFormData({ details: toDetails(base), passcodeToken: "tok", documents: [file] });
    expect(body.get("fullName")).toBe("Samuel Adeyemi");
    expect(body.get("passcodeToken")).toBe("tok");
    expect(body.get("agreedToRules")).toBe("true");
    expect(body.getAll("documents")).toHaveLength(1);
    expect(body.has("morningRoutine")).toBe(false);
  });
});

describe("bookingToValues", () => {
  it("maps a booking back to form strings", () => {
    const booking = {
      fullName: "A B", callUpNumber: "X/1/2345", whatsappPhone: "0801", gender: "female",
      bedSlot: { id: "b1" }, lightsOutRoutine: null, morningRoutine: "wake_0600",
      pickup: { gate: { id: "g1" }, batch: null }, luggageNote: null, welfareNeed: null,
      nextOfKin: { name: "Mum", relation: "Mother", phone: null },
    } as unknown as Booking;
    expect(bookingToValues(booking)).toMatchObject({
      bedSlotId: "b1", lightsOutRoutine: "", morningRoutine: "wake_0600",
      pickupGateId: "g1", pickupBatchId: "", nextOfKinName: "Mum", nextOfKinPhone: "",
    });
  });
});

describe("checkDocuments", () => {
  const file = (name: string, size = 100) => new File([new Uint8Array(size)], name);

  it("accepts pdf, jpg and png within the limits", () => {
    expect(checkDocuments([file("a.pdf"), file("b.JPG")]).accepted).toHaveLength(2);
  });

  it("rejects bad formats, oversize files and overflow", () => {
    const result = checkDocuments([file("a.exe"), file("big.png", 6 * 1024 * 1024), file("c.png"), file("d.png")], 2);
    expect(result.accepted.map((f) => f.name)).toEqual(["c.png"]);
    expect(result.errors).toHaveLength(3);
  });
});
