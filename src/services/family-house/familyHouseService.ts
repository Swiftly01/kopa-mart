import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
// import { FamilyHouse } from "@/types/familyHouse";
import type {
  FamilyHouse,
  Lodge,
  LodgeAvailability,
  LodgeImage,
  LodgeListItem,
  LodgeListParams,
  LodgeMeta,
  LodgePayload,
  Paginated,
} from "@/types/familyHouse";

const BASE = `${apiBaseUrl}/api/v1/family-house`;

// house admin: the house, form options, lodges and lodge photos.
// every method returns the unwrapped `data` of the { success, message, data } reply
export class FamilyHouseService {
  static async getMyHouse(): Promise<FamilyHouse> {
    const response = await apiClient.get<ApiResponse<FamilyHouse>>(`${BASE}/me`);
    return response.data.data;
  }

  static async getMeta(): Promise<LodgeMeta> {
    const response = await apiClient.get<ApiResponse<LodgeMeta>>(`${BASE}/meta`);
    return response.data.data;
  }

  // ---- lodges ----

  static async getLodges(
    params?: LodgeListParams,
  ): Promise<Paginated<LodgeListItem>> {
    const response = await apiClient.get<ApiResponse<Paginated<LodgeListItem>>>(
      `${BASE}/lodges`,
      { params },
    );
    return response.data.data;
  }

  static async getLodge(lodgeId: string): Promise<Lodge> {
    const response = await apiClient.get<ApiResponse<Lodge>>(
      `${BASE}/lodges/${lodgeId}`,
    );
    return response.data.data;
  }

  static async createLodge(payload: LodgePayload): Promise<Lodge> {
    const response = await apiClient.post<ApiResponse<Lodge>>(
      `${BASE}/lodges`,
      payload,
    );
    return response.data.data;
  }

  static async updateLodge(
    lodgeId: string,
    payload: LodgePayload,
  ): Promise<Lodge> {
    const response = await apiClient.patch<ApiResponse<Lodge>>(
      `${BASE}/lodges/${lodgeId}`,
      payload,
    );
    return response.data.data;
  }

  static async publishLodge(lodgeId: string): Promise<Lodge> {
    const response = await apiClient.post<ApiResponse<Lodge>>(
      `${BASE}/lodges/${lodgeId}/publish`,
    );
    return response.data.data;
  }

  static async unpublishLodge(lodgeId: string): Promise<Lodge> {
    const response = await apiClient.post<ApiResponse<Lodge>>(
      `${BASE}/lodges/${lodgeId}/unpublish`,
    );
    return response.data.data;
  }

  static async setAvailability(
    lodgeId: string,
    availability: LodgeAvailability,
  ): Promise<Lodge> {
    const response = await apiClient.patch<ApiResponse<Lodge>>(
      `${BASE}/lodges/${lodgeId}/availability`,
      { availability },
    );
    return response.data.data;
  }

  static async archiveLodge(lodgeId: string): Promise<void> {
    await apiClient.delete(`${BASE}/lodges/${lodgeId}`);
  }

  // ---- photos (5 to 8 per lodge, one cover) ----

  static async getImages(lodgeId: string): Promise<LodgeImage[]> {
    const response = await apiClient.get<ApiResponse<LodgeImage[]>>(
      `${BASE}/lodges/${lodgeId}/images`,
    );
    return response.data.data;
  }

  // multipart; the upload is all-or-nothing and returns the whole gallery
  static async uploadImages(
    lodgeId: string,
    files: File[],
  ): Promise<LodgeImage[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    const response = await apiClient.post<ApiResponse<LodgeImage[]>>(
      `${BASE}/lodges/${lodgeId}/images`,
      formData,
    );
    return response.data.data;
  }

  static async updateImage(
    lodgeId: string,
    imageId: string,
    payload: { label?: string | null; isCover?: boolean },
  ): Promise<LodgeImage[]> {
    const response = await apiClient.patch<ApiResponse<LodgeImage[]>>(
      `${BASE}/lodges/${lodgeId}/images/${imageId}`,
      payload,
    );
    return response.data.data;
  }

  static async deleteImage(
    lodgeId: string,
    imageId: string,
  ): Promise<LodgeImage[]> {
    const response = await apiClient.delete<ApiResponse<LodgeImage[]>>(
      `${BASE}/lodges/${lodgeId}/images/${imageId}`,
    );
    return response.data.data;
  }
}
