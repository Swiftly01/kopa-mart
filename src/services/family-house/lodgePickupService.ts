import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
import type { AssemblyGate, Lodge, PickupBatch } from "@/types/familyHouse";
import type {
  AlertRidersResult,
  BatchPayload,
  GatePayload,
  PickupSettingsPayload,
  TransitDashboard,
} from "@/types/familyHousePickup";

const BASE = `${apiBaseUrl}/api/v1/family-house/lodges`;

// camp pickup: settings, assembly gates, shuttle trips and the live dashboard
export class LodgePickupService {
  static async updateSettings(
    lodgeId: string,
    payload: PickupSettingsPayload,
  ): Promise<Lodge> {
    const response = await apiClient.patch<ApiResponse<Lodge>>(
      `${BASE}/${lodgeId}/pickup`,
      payload,
    );
    return response.data.data;
  }

  // ---- gates (every call returns the full list) ----

  static async addGate(
    lodgeId: string,
    payload: GatePayload,
  ): Promise<AssemblyGate[]> {
    const response = await apiClient.post<ApiResponse<AssemblyGate[]>>(
      `${BASE}/${lodgeId}/pickup/gates`,
      payload,
    );
    return response.data.data;
  }

  static async updateGate(
    lodgeId: string,
    gateId: string,
    payload: GatePayload,
  ): Promise<AssemblyGate[]> {
    const response = await apiClient.patch<ApiResponse<AssemblyGate[]>>(
      `${BASE}/${lodgeId}/pickup/gates/${gateId}`,
      payload,
    );
    return response.data.data;
  }

  static async deleteGate(
    lodgeId: string,
    gateId: string,
  ): Promise<AssemblyGate[]> {
    const response = await apiClient.delete<ApiResponse<AssemblyGate[]>>(
      `${BASE}/${lodgeId}/pickup/gates/${gateId}`,
    );
    return response.data.data;
  }

  // ---- shuttle trips (every call returns the full list) ----

  static async addBatch(
    lodgeId: string,
    payload: BatchPayload,
  ): Promise<PickupBatch[]> {
    const response = await apiClient.post<ApiResponse<PickupBatch[]>>(
      `${BASE}/${lodgeId}/pickup/batches`,
      payload,
    );
    return response.data.data;
  }

  static async updateBatch(
    lodgeId: string,
    batchId: string,
    payload: BatchPayload,
  ): Promise<PickupBatch[]> {
    const response = await apiClient.patch<ApiResponse<PickupBatch[]>>(
      `${BASE}/${lodgeId}/pickup/batches/${batchId}`,
      payload,
    );
    return response.data.data;
  }

  static async deleteBatch(
    lodgeId: string,
    batchId: string,
  ): Promise<PickupBatch[]> {
    const response = await apiClient.delete<ApiResponse<PickupBatch[]>>(
      `${BASE}/${lodgeId}/pickup/batches/${batchId}`,
    );
    return response.data.data;
  }

  static async setBatchStatus(
    lodgeId: string,
    batchId: string,
    status: PickupBatch["status"],
  ): Promise<PickupBatch[]> {
    const response = await apiClient.post<ApiResponse<PickupBatch[]>>(
      `${BASE}/${lodgeId}/pickup/batches/${batchId}/status`,
      { status },
    );
    return response.data.data;
  }

  static async alertRiders(
    lodgeId: string,
    batchId: string,
    message: string,
  ): Promise<AlertRidersResult> {
    const response = await apiClient.post<ApiResponse<AlertRidersResult>>(
      `${BASE}/${lodgeId}/pickup/batches/${batchId}/alert`,
      { message },
    );
    return response.data.data;
  }

  // ---- live dashboard ----

  static async getTransit(lodgeId: string): Promise<TransitDashboard> {
    const response = await apiClient.get<ApiResponse<TransitDashboard>>(
      `${BASE}/${lodgeId}/transit`,
    );
    return response.data.data;
  }
}
