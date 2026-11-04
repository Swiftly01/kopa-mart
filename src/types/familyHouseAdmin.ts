// Super-admin family house types. Mirrors FAMILY_HOUSE_API.md (Part A).
import type { ListParams } from "./familyHouse";

export interface HouseAdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

// one house as the super admin sees it (create, get, list item, assign, remove)
export interface AdminFamilyHouse {
  id: string;
  name: string;
  fellowship: string | null;
  address: string | null;
  stateName: string | null;
  lgaName: string | null;
  contactPhone: string | null;
  description: string | null;
  isActive: boolean;
  admin: HouseAdminUser | null;
  lodgeCount: number; // archived lodges are not counted
  createdAt: string;
}

export interface AdminFamilyHouseStats {
  total: number;
  active: number;
  inactive: number;
  withoutAdmin: number;
  pendingApplications: number;
}

export interface AdminFamilyHouseListParams extends ListParams {
  isActive?: boolean;
  hasAdmin?: boolean;
  stateCode?: string;
}

// POST /admin/family-houses (name and adminUserId are required)
export interface CreateFamilyHousePayload {
  name: string;
  adminUserId: string;
  fellowship?: string;
  address?: string;
  stateCode?: string;
  lgaName?: string;
  contactPhone?: string;
  description?: string;
}

// PATCH /admin/family-houses/:id (all optional; stateCode and lgaName go together)
export interface UpdateFamilyHousePayload {
  name?: string;
  fellowship?: string;
  address?: string;
  stateCode?: string;
  lgaName?: string;
  contactPhone?: string;
  description?: string;
  isActive?: boolean;
}
