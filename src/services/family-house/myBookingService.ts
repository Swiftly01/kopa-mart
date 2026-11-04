import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import { toBookingFormData } from "@/lib/corper-lodge/bookingForm";
import type { ApiResponse } from "@/types/category";
import type { Paginated } from "@/types/familyHouse";
import type { Booking } from "@/types/familyHouseBooking";
import type {
  CreateBookingInput,
  MyBookingParams,
  UpdateBookingPayload,
} from "@/types/corperLodge";

const LODGES = `${apiBaseUrl}/api/v1/lodges`;
const BOOKINGS = `${apiBaseUrl}/api/v1/lodge-bookings`;

// a corper's own booking: submit, view, edit, manage documents, cancel.
// every method returns the unwrapped `data` of the { success, message, data } reply
export class MyBookingService {
  // multipart: the browser sets the boundary, so no content type header here
  static async create(lodgeId: string, input: CreateBookingInput): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>(
      `${LODGES}/${lodgeId}/bookings`,
      toBookingFormData(input),
    );
    return response.data.data;
  }

  static async list(params?: MyBookingParams): Promise<Paginated<Booking>> {
    const response = await apiClient.get<ApiResponse<Paginated<Booking>>>(`${BOOKINGS}/mine`, {
      params,
    });
    return response.data.data;
  }

  static async get(bookingId: string): Promise<Booking> {
    const response = await apiClient.get<ApiResponse<Booking>>(`${BOOKINGS}/${bookingId}`);
    return response.data.data;
  }

  static async update(bookingId: string, payload: UpdateBookingPayload): Promise<Booking> {
    const response = await apiClient.patch<ApiResponse<Booking>>(
      `${BOOKINGS}/${bookingId}`,
      payload,
    );
    return response.data.data;
  }

  static async addDocuments(bookingId: string, files: File[]): Promise<Booking> {
    const body = new FormData();
    files.forEach((file) => body.append("documents", file));
    const response = await apiClient.post<ApiResponse<Booking>>(
      `${BOOKINGS}/${bookingId}/documents`,
      body,
    );
    return response.data.data;
  }

  static async removeDocument(bookingId: string, documentId: string): Promise<Booking> {
    const response = await apiClient.delete<ApiResponse<Booking>>(
      `${BOOKINGS}/${bookingId}/documents/${documentId}`,
    );
    return response.data.data;
  }

  static async cancel(bookingId: string): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>(`${BOOKINGS}/${bookingId}/cancel`);
    return response.data.data;
  }
}
