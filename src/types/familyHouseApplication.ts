// Family house application types. Mirrors FAMILY_HOUSE_API.md (Part A2).
import type { ListParams } from "./familyHouse";

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface FamilyHouseApplication {
  id: string;
  status: ApplicationStatus;
  houseName: string;
  fellowship: string | null;
  address: string;
  stateName: string;
  lgaName: string;
  contactPhone: string;
  description: string | null;
  applicant: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string | null;
  };
  rejectionReason: string | null;
  reviewedAt: string | null;
  // filled once approved
  familyHouse: { id: string; name: string } | null;
  createdAt: string;
}

export type ApplicationStats = Record<ApplicationStatus, number>;

export interface ApplicationListParams extends ListParams {
  status?: ApplicationStatus;
}
