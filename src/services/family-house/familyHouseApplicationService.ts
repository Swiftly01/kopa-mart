import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
import type { Paginated } from "@/types/familyHouse";
import type {
  ApplicationListParams,
  ApplicationStats,
  FamilyHouseApplication,
} from "@/types/familyHouseApplication";

const ADMIN_BASE = `${apiBaseUrl}/api/v1/admin/family-house-applications`;

// Part A2, super admin side: the review queue. (Buyers and sellers do not register
// houses in the app, so the apply / my-applications endpoints are not used.)
export class FamilyHouseApplicationService {
  // ---- super admin review queue ----

  // pending ones are listed oldest first so the queue is worked in order
  static async getApplications(
    params?: ApplicationListParams,
  ): Promise<Paginated<FamilyHouseApplication>> {
    const response = await apiClient.get<
      ApiResponse<Paginated<FamilyHouseApplication>>
    >(ADMIN_BASE, { params });
    return response.data.data;
  }

  static async getStats(): Promise<ApplicationStats> {
    const response = await apiClient.get<ApiResponse<ApplicationStats>>(
      `${ADMIN_BASE}/stats`,
    );
    return response.data.data;
  }

  static async getApplication(
    applicationId: string,
  ): Promise<FamilyHouseApplication> {
    const response = await apiClient.get<ApiResponse<FamilyHouseApplication>>(
      `${ADMIN_BASE}/${applicationId}`,
    );
    return response.data.data;
  }

  // creates the house and makes the applicant its admin, all or nothing
  static async approve(applicationId: string): Promise<FamilyHouseApplication> {
    const response = await apiClient.post<ApiResponse<FamilyHouseApplication>>(
      `${ADMIN_BASE}/${applicationId}/approve`,
    );
    return response.data.data;
  }

  static async reject(
    applicationId: string,
    reason: string,
  ): Promise<FamilyHouseApplication> {
    const response = await apiClient.post<ApiResponse<FamilyHouseApplication>>(
      `${ADMIN_BASE}/${applicationId}/reject`,
      { reason },
    );
    return response.data.data;
  }
}
