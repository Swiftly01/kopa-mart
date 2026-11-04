import { describe, expect, it } from "vitest";
import {
  adminFullName,
  houseToEditValues,
  toCreateHousePayload,
  toUpdateHousePayload,
} from "./housePayloads";
import { toBool } from "./payloads";
import { APPLICATION_STATUS, HOUSE_ACTIVITY } from "./statusStyles";
import {
  createHouseSchema,
  editHouseSchema,
  rejectApplicationSchema,
} from "@/schemas/familyHouseSchemas";

const ADMIN_ID = "9f1c2a40-5b7e-4d0a-8c11-2f6a7d3e9b01";
const emptyHouse = {
  name: "Grace Haven Christian Family House",
  fellowship: "",
  address: "",
  stateCode: "",
  lgaName: "",
  contactPhone: "",
  description: "",
};
const problems = (result: { success: boolean; error?: { issues: { path: (string | number)[] }[] } }) =>
  result.success ? [] : result.error!.issues.map((i) => i.path.join("."));

describe("create house form", () => {
  it("needs only a name and an admin", () => {
    expect(createHouseSchema.safeParse({ ...emptyHouse, adminUserId: ADMIN_ID }).success).toBe(true);
  });
  it("requires an admin", () => {
    expect(problems(createHouseSchema.safeParse({ ...emptyHouse, adminUserId: "" }))).toEqual(["adminUserId"]);
  });
  it("requires a name of at most 150 characters", () => {
    expect(createHouseSchema.safeParse({ ...emptyHouse, name: "", adminUserId: ADMIN_ID }).success).toBe(false);
    expect(createHouseSchema.safeParse({ ...emptyHouse, name: "x".repeat(151), adminUserId: ADMIN_ID }).success).toBe(false);
    expect(createHouseSchema.safeParse({ ...emptyHouse, name: "x".repeat(150), adminUserId: ADMIN_ID }).success).toBe(true);
  });
  it("sends state and LGA together or not at all", () => {
    const base = { ...emptyHouse, adminUserId: ADMIN_ID };
    expect(problems(createHouseSchema.safeParse({ ...base, stateCode: "OS" }))).toEqual(["lgaName"]);
    expect(problems(createHouseSchema.safeParse({ ...base, lgaName: "Ede North" }))).toEqual(["lgaName"]);
    expect(createHouseSchema.safeParse({ ...base, stateCode: "OS", lgaName: "Ede North" }).success).toBe(true);
  });
  it("address is optional but 10 to 500 characters when given", () => {
    const base = { ...emptyHouse, adminUserId: ADMIN_ID };
    expect(createHouseSchema.safeParse({ ...base, address: "short" }).success).toBe(false);
    expect(createHouseSchema.safeParse({ ...base, address: "Plot 7, Fellowship Close" }).success).toBe(true);
    expect(createHouseSchema.safeParse({ ...base, address: "x".repeat(501) }).success).toBe(false);
  });
  it("checks the phone number like the API", () => {
    const base = { ...emptyHouse, adminUserId: ADMIN_ID };
    expect(createHouseSchema.safeParse({ ...base, contactPhone: "0803 456 7891" }).success).toBe(true);
    expect(createHouseSchema.safeParse({ ...base, contactPhone: "+2348034567891" }).success).toBe(true);
    expect(createHouseSchema.safeParse({ ...base, contactPhone: "12345" }).success).toBe(false);
  });
});

describe("edit house form", () => {
  it("accepts a switched-off house", () => {
    expect(editHouseSchema.safeParse({ ...emptyHouse, isActive: false }).success).toBe(true);
  });
});

describe("reject application reason", () => {
  it("is 5 to 300 characters", () => {
    expect(rejectApplicationSchema.safeParse({ reason: "nope" }).success).toBe(false);
    expect(rejectApplicationSchema.safeParse({ reason: "Cannot verify" }).success).toBe(true);
    expect(rejectApplicationSchema.safeParse({ reason: "x".repeat(301) }).success).toBe(false);
  });
});

describe("request bodies", () => {
  it("create sends only what was filled in", () => {
    expect(toCreateHousePayload({ ...emptyHouse, adminUserId: ADMIN_ID })).toEqual({
      name: "Grace Haven Christian Family House",
      adminUserId: ADMIN_ID,
    });
  });
  it("create trims and keeps the state and LGA pair", () => {
    const payload = toCreateHousePayload({
      ...emptyHouse,
      name: "  Grace Haven House  ",
      fellowship: " NCCF ",
      stateCode: "OS",
      lgaName: "Ede North",
      contactPhone: "0803 456 7891",
      adminUserId: ADMIN_ID,
    });
    expect(payload).toEqual({
      name: "Grace Haven House",
      fellowship: "NCCF",
      stateCode: "OS",
      lgaName: "Ede North",
      contactPhone: "0803 456 7891",
      adminUserId: ADMIN_ID,
    });
  });
  it("update keeps isActive false (it is a real answer, not an empty one)", () => {
    expect(toUpdateHousePayload({ ...emptyHouse, isActive: false })).toEqual({
      name: "Grace Haven Christian Family House",
      isActive: false,
    });
  });
  it("update never sends fields the API would reject as unknown", () => {
    const keys = Object.keys(toUpdateHousePayload({ ...emptyHouse, fellowship: "NCCF", isActive: true })).sort();
    expect(keys).toEqual(["fellowship", "isActive", "name"]);
  });
});

describe("helpers", () => {
  it("fills the edit form from a house, leaving the state code to be resolved", () => {
    const values = houseToEditValues({
      id: "h1",
      name: "Grace Haven",
      fellowship: null,
      address: null,
      stateName: "Osun",
      lgaName: "Ede North",
      contactPhone: null,
      description: null,
      isActive: true,
      admin: null,
      lodgeCount: 0,
      createdAt: "2026-11-01T09:12:44.000Z",
    });
    expect(values.stateCode).toBe("");
    expect(values.lgaName).toBe("Ede North");
    expect(values.fellowship).toBe("");
    expect(values.isActive).toBe(true);
  });
  it("names an admin", () => {
    expect(adminFullName({ firstName: "David", lastName: "Adeleke" })).toBe("David Adeleke");
    expect(adminFullName({ firstName: "David", lastName: "" })).toBe("David");
  });
  it("reads true / false from the URL", () => {
    expect(toBool("true")).toBe(true);
    expect(toBool("false")).toBe(false);
    expect(toBool("")).toBeUndefined();
    expect(toBool("yes")).toBeUndefined();
  });
  it("names every application status", () => {
    expect(Object.keys(APPLICATION_STATUS).sort()).toEqual(["approved", "pending", "rejected"]);
    expect(HOUSE_ACTIVITY.inactive.label).toBe("Inactive");
  });
});
