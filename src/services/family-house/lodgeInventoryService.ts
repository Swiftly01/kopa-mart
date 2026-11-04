import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
import type {
  AutoAssignResult,
  BedSlot,
  BedSlotsData,
  CreateBedSlotPayload,
  GenerateBedsPayload,
  InventoryBoard,
  Room,
  RoomPayload,
  UpdateBedSlotPayload,
} from "@/types/familyHouse";

const BASE = `${apiBaseUrl}/api/v1/family-house/lodges`;

// bed slots, rooms and the inventory board of one lodge
export class LodgeInventoryService {
  // ---- bed slots ----

  static async getBedSlots(lodgeId: string): Promise<BedSlotsData> {
    const response = await apiClient.get<ApiResponse<BedSlotsData>>(
      `${BASE}/${lodgeId}/bed-slots`,
    );
    return response.data.data;
  }

  static async addBedSlot(
    lodgeId: string,
    payload: CreateBedSlotPayload,
  ): Promise<BedSlot> {
    const response = await apiClient.post<ApiResponse<BedSlot>>(
      `${BASE}/${lodgeId}/bed-slots`,
      payload,
    );
    return response.data.data;
  }

  // "Auto-Calculate": appends numbered slots after the existing ones
  static async generateBedSlots(
    lodgeId: string,
    payload: GenerateBedsPayload,
  ): Promise<BedSlot[]> {
    const response = await apiClient.post<ApiResponse<BedSlot[]>>(
      `${BASE}/${lodgeId}/bed-slots/generate`,
      payload,
    );
    return response.data.data;
  }

  static async updateBedSlot(
    lodgeId: string,
    slotId: string,
    payload: UpdateBedSlotPayload,
  ): Promise<BedSlot> {
    const response = await apiClient.patch<ApiResponse<BedSlot>>(
      `${BASE}/${lodgeId}/bed-slots/${slotId}`,
      payload,
    );
    return response.data.data;
  }

  static async deleteBedSlot(lodgeId: string, slotId: string): Promise<void> {
    await apiClient.delete(`${BASE}/${lodgeId}/bed-slots/${slotId}`);
  }

  // ---- inventory board ----

  static async getInventory(lodgeId: string): Promise<InventoryBoard> {
    const response = await apiClient.get<ApiResponse<InventoryBoard>>(
      `${BASE}/${lodgeId}/inventory`,
    );
    return response.data.data;
  }

  static async autoAssign(lodgeId: string): Promise<AutoAssignResult> {
    const response = await apiClient.post<ApiResponse<AutoAssignResult>>(
      `${BASE}/${lodgeId}/inventory/auto-assign`,
    );
    return response.data.data;
  }

  // ---- rooms (every call returns the full room list) ----

  static async getRooms(lodgeId: string): Promise<Room[]> {
    const response = await apiClient.get<ApiResponse<Room[]>>(
      `${BASE}/${lodgeId}/rooms`,
    );
    return response.data.data;
  }

  static async addRoom(lodgeId: string, payload: RoomPayload): Promise<Room[]> {
    const response = await apiClient.post<ApiResponse<Room[]>>(
      `${BASE}/${lodgeId}/rooms`,
      payload,
    );
    return response.data.data;
  }

  static async updateRoom(
    lodgeId: string,
    roomId: string,
    payload: RoomPayload,
  ): Promise<Room[]> {
    const response = await apiClient.patch<ApiResponse<Room[]>>(
      `${BASE}/${lodgeId}/rooms/${roomId}`,
      payload,
    );
    return response.data.data;
  }

  static async deleteRoom(lodgeId: string, roomId: string): Promise<Room[]> {
    const response = await apiClient.delete<ApiResponse<Room[]>>(
      `${BASE}/${lodgeId}/rooms/${roomId}`,
    );
    return response.data.data;
  }
}
