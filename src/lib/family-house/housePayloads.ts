import type {
  CreateHouseValues,
  EditHouseValues,
} from "@/schemas/familyHouseSchemas";
import type {
  CreateFamilyHousePayload,
  UpdateFamilyHousePayload,
} from "@/types/familyHouseAdmin";
import type { AdminFamilyHouse } from "@/types/familyHouseAdmin";
import { compact } from "./payloads";

// Form values -> request bodies for Part A. The API rejects unknown fields
// and reads a missing field as "not provided", so empty answers are left out
// (house PATCH has no documented way to clear a field with null).

export const toCreateHousePayload = (v: CreateHouseValues): CreateFamilyHousePayload => ({
  ...compact({
    fellowship: v.fellowship,
    address: v.address,
    stateCode: v.stateCode,
    lgaName: v.lgaName,
    contactPhone: v.contactPhone,
    description: v.description,
  }),
  name: v.name.trim(),
  adminUserId: v.adminUserId,
});

export const toUpdateHousePayload = (v: EditHouseValues): UpdateFamilyHousePayload =>
  compact({
    name: v.name,
    fellowship: v.fellowship,
    address: v.address,
    stateCode: v.stateCode,
    lgaName: v.lgaName,
    contactPhone: v.contactPhone,
    description: v.description,
    isActive: v.isActive,
  });

// the house stores names, the form works with the state code (resolved from the
// loaded states list), so `stateCode` starts empty and is filled in afterwards
export const houseToEditValues = (house: AdminFamilyHouse): EditHouseValues => ({
  name: house.name,
  fellowship: house.fellowship ?? "",
  address: house.address ?? "",
  stateCode: "",
  lgaName: house.lgaName ?? "",
  contactPhone: house.contactPhone ?? "",
  description: house.description ?? "",
  isActive: house.isActive,
});

export const adminFullName = (admin: { firstName: string; lastName: string }) =>
  `${admin.firstName} ${admin.lastName}`.trim();
