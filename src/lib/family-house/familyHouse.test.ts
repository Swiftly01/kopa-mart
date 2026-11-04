import { describe, expect, it } from "vitest";
import { compact, orNull, telHref, toOptionalNumber } from "./payloads";
import { checkLodgePhotos } from "./photoRules";
import { formatPickupDate, formatTime, formatTimeRange, initialsOf, isEndAfterStart } from "./time";
import { batchSchema, generateBedsSchema, identitySchema, newLodgeSchema, roomSchema } from "@/schemas/lodgeSchemas";

const file = (name: string, mb = 1) => new File([new Uint8Array(mb * 1024 * 1024)], name);

describe("time helpers", () => {
  it("formats 24h times", () => {
    expect(formatTime("08:00")).toBe("8:00 AM");
    expect(formatTime("00:30")).toBe("12:30 AM");
    expect(formatTime("12:00")).toBe("12:00 PM");
    expect(formatTime("14:05")).toBe("2:05 PM");
    expect(formatTimeRange("08:00", "10:00")).toBe("8:00 AM - 10:00 AM");
  });
  it("parses pickup dates as local days", () => {
    expect(formatPickupDate("2026-11-26")).toContain("26");
    expect(formatPickupDate(null)).toBe("Not set");
  });
  it("initials and time order", () => {
    expect(initialsOf("Samuel Adeyemi O.")).toBe("SA");
    expect(isEndAfterStart("08:00", "10:00")).toBe(true);
    expect(isEndAfterStart("10:00", "08:00")).toBe(false);
  });
});

describe("payload helpers", () => {
  it("compact drops empty answers and trims", () => {
    expect(compact({ a: " x ", b: "", c: undefined, d: 0, e: NaN, f: false })).toEqual({ a: "x", d: 0, f: false });
  });
  it("orNull clears empty strings", () => {
    expect(orNull("  ")).toBeNull();
    expect(orNull(" hi ")).toBe("hi");
  });
  it("toOptionalNumber", () => {
    expect(toOptionalNumber("")).toBeUndefined();
    expect(toOptionalNumber("12.5")).toBe(12.5);
    expect(toOptionalNumber("abc")).toBeUndefined();
  });
  it("telHref keeps digits and plus", () => {
    expect(telHref("0803 456-7891")).toBe("tel:08034567891");
  });
});

describe("photo rules", () => {
  it("accepts valid files and explains rejects", () => {
    const { accepted, problems } = checkLodgePhotos(0, [file("a.jpg"), file("b.pdf"), file("c.png", 11)]);
    expect(accepted.map((f) => f.name)).toEqual(["a.jpg"]);
    expect(problems).toHaveLength(2);
  });
  it("respects the 8 photo cap", () => {
    const { accepted, problems } = checkLodgePhotos(7, [file("a.jpg"), file("b.jpg")]);
    expect(accepted).toHaveLength(1);
    expect(problems[0]).toContain("at most 8");
  });
});

describe("schemas", () => {
  it("new lodge needs name and address lengths", () => {
    expect(newLodgeSchema.safeParse({ name: "abc", address: "short" }).success).toBe(false);
    expect(newLodgeSchema.safeParse({ name: "Grace Haven", address: "Plot 7, Fellowship Close" }).success).toBe(true);
  });
  const identity = {
    name: "Grace Haven", fellowship: "", address: "Plot 7, Fellowship Close", stateCode: "", lgaName: "",
    coordinatorName: "", hotline: "", whatsappNumber: "", landmark: "", mapsUrl: "", latitude: "", longitude: "", pricePerBed: "",
  };
  it("identity accepts empties and formatted phones", () => {
    expect(identitySchema.safeParse(identity).success).toBe(true);
    expect(identitySchema.safeParse({ ...identity, hotline: "0803 456 7891" }).success).toBe(true);
    expect(identitySchema.safeParse({ ...identity, hotline: "123" }).success).toBe(false);
  });
  it("identity needs state and LGA together", () => {
    expect(identitySchema.safeParse({ ...identity, stateCode: "OS" }).success).toBe(false);
    expect(identitySchema.safeParse({ ...identity, stateCode: "OS", lgaName: "Ede North" }).success).toBe(true);
  });
  it("batch end must follow start", () => {
    const b = { label: "Batch 01", startTime: "10:00", endTime: "08:00", capacity: "18", gateId: "", vehicleName: "", driverName: "", driverPhone: "", tripMinutes: "", vehicleNote: "" };
    expect(batchSchema.safeParse(b).success).toBe(false);
    expect(batchSchema.safeParse({ ...b, endTime: "12:00" }).success).toBe(true);
    expect(batchSchema.safeParse({ ...b, endTime: "12:00", capacity: "101" }).success).toBe(false);
  });
  it("generate beds needs at least one", () => {
    expect(generateBedsSchema.safeParse({ maleCount: "0", femaleCount: "0" }).success).toBe(false);
    expect(generateBedsSchema.safeParse({ maleCount: "16", femaleCount: "0" }).success).toBe(true);
  });
  it("room features limit", () => {
    const room = { name: "Quad", description: "", kind: "shared", wing: "", features: "", rentContribution: "" };
    expect(roomSchema.safeParse(room).success).toBe(true);
    expect(roomSchema.safeParse({ ...room, features: Array(13).fill("Fan x").join(", ") }).success).toBe(false);
  });
});
