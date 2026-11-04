import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
import type { Paginated } from "@/types/familyHouse";
import type {
  AdminFamilyHouse,
  AdminFamilyHouseListParams,
  AdminFamilyHouseStats,
  CreateFamilyHousePayload,
  UpdateFamilyHousePayload,
} from "@/types/familyHouseAdmin";

const BASE = `${apiBaseUrl}/api/v1/admin/family-houses`;

// super admin: create houses and manage who runs them (Part A).
// every method returns the unwrapped `data` of the { success, message, data } reply
export class AdminFamilyHouseService {
  static async getStats(): Promise<AdminFamilyHouseStats> {
    const response = await apiClient.get<ApiResponse<AdminFamilyHouseStats>>(
      `${BASE}/stats`,
    );
    return response.data.data;
  }

  static async getHouses(
    params?: AdminFamilyHouseListParams,
  ): Promise<Paginated<AdminFamilyHouse>> {
    const response = await apiClient.get<
      ApiResponse<Paginated<AdminFamilyHouse>>
    >(BASE, { params });
    return response.data.data;
  }

  static async getHouse(houseId: string): Promise<AdminFamilyHouse> {
    const response = await apiClient.get<ApiResponse<AdminFamilyHouse>>(
      `${BASE}/${houseId}`,
    );
    return response.data.data;
  }

  static async createHouse(
    payload: CreateFamilyHousePayload,
  ): Promise<AdminFamilyHouse> {
    const response = await apiClient.post<ApiResponse<AdminFamilyHouse>>(
      BASE,
      payload,
    );
    return response.data.data;
  }

  static async updateHouse(
    houseId: string,
    payload: UpdateFamilyHousePayload,
  ): Promise<AdminFamilyHouse> {
    const response = await apiClient.patch<ApiResponse<AdminFamilyHouse>>(
      `${BASE}/${houseId}`,
      payload,
    );
    return response.data.data;
  }

  // the previous admin goes back to buyer; the new admin is notified
  static async assignAdmin(
    houseId: string,
    userId: string,
  ): Promise<AdminFamilyHouse> {
    const response = await apiClient.put<ApiResponse<AdminFamilyHouse>>(
      `${BASE}/${houseId}/admin`,
      { userId },
    );
    return response.data.data;
  }

  // the admin goes back to buyer; the reply has `admin: null`
  static async removeAdmin(houseId: string): Promise<AdminFamilyHouse> {
    const response = await apiClient.delete<ApiResponse<AdminFamilyHouse>>(
      `${BASE}/${houseId}/admin`,
    );
    return response.data.data;
  }
}
