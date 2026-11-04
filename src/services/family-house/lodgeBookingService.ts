import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
import type { Paginated } from "@/types/familyHouse";
import type {
  Booking,
  BookingListParams,
  BroadcastPayload,
  BroadcastResult,
  DeskSummary,
  ManualEntryPayload,
  TransitStatus,
} from "@/types/familyHouseBooking";

const BASE = `${apiBaseUrl}/api/v1/family-house/bookings`;

// corper bookings seen from the house admin's verification desk
export class LodgeBookingService {
  static async getBookings(
    params?: BookingListParams,
  ): Promise<Paginated<Booking>> {
    const response = await apiClient.get<ApiResponse<Paginated<Booking>>>(BASE, {
      params,
    });
    return response.data.data;
  }

  static async getSummary(lodgeId: string): Promise<DeskSummary> {
    const response = await apiClient.get<ApiResponse<DeskSummary>>(
      `${BASE}/summary`,
      { params: { lodgeId } },
    );
    return response.data.data;
  }

  static async getBooking(bookingId: string): Promise<Booking> {
    const response = await apiClient.get<ApiResponse<Booking>>(
      `${BASE}/${bookingId}`,
    );
    return response.data.data;
  }

  static async getByPasscode(passcode: string): Promise<Booking> {
    const response = await apiClient.get<ApiResponse<Booking>>(
      `${BASE}/passcode/${encodeURIComponent(passcode)}`,
    );
    return response.data.data;
  }

  // ---- decisions (these return no body) ----

  static async confirm(bookingId: string): Promise<void> {
    await apiClient.post(`${BASE}/${bookingId}/confirm`);
  }

  static async reject(bookingId: string, reason: string): Promise<void> {
    await apiClient.post(`${BASE}/${bookingId}/reject`, { reason });
  }

  // "Admit & Issue Lodge Key"
  static async checkIn(bookingId: string): Promise<void> {
    await apiClient.post(`${BASE}/${bookingId}/check-in`);
  }

  static async verifyDocuments(bookingId: string): Promise<void> {
    await apiClient.post(`${BASE}/${bookingId}/documents/verify`);
  }

  // ---- these return the updated booking ----

  static async assignBed(bookingId: string, bedSlotId: string): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>(
      `${BASE}/${bookingId}/assign-bed`,
      { bedSlotId },
    );
    return response.data.data;
  }

  static async setTransit(
    bookingId: string,
    status: Exclude<TransitStatus, "awaiting">,
  ): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>(
      `${BASE}/${bookingId}/transit`,
      { status },
    );
    return response.data.data;
  }

  static async createManual(payload: ManualEntryPayload): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>(BASE, payload);
    return response.data.data;
  }

  static async broadcast(payload: BroadcastPayload): Promise<BroadcastResult> {
    const response = await apiClient.post<ApiResponse<BroadcastResult>>(
      `${BASE}/broadcast`,
      payload,
    );
    return response.data.data;
  }

  // CSV file (lodge-manifest.csv); same filters as the roster, up to 5,000 rows
  static async exportManifest(params?: BookingListParams): Promise<Blob> {
    const response = await apiClient.get<Blob>(`${BASE}/export`, {
      params,
      responseType: "blob",
    });
    return response.data;
  }
}
