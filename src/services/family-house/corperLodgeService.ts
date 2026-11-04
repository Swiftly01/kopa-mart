import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import type { ApiResponse } from "@/types/category";
import type { BedSlot, Paginated, Wing } from "@/types/familyHouse";
import type {
  CorperLodgeParams,
  LodgeCard,
  LodgeDetail,
  PasscodeTicket,
} from "@/types/corperLodge";

const BASE = `${apiBaseUrl}/api/v1/lodges`;

// corper side: browse published lodges and prepare a booking.
// every method returns the unwrapped `data` of the { success, message, data } reply
export class CorperLodgeService {
  static async search(params?: CorperLodgeParams): Promise<Paginated<LodgeCard>> {
    const response = await apiClient.get<ApiResponse<Paginated<LodgeCard>>>(BASE, { params });
    return response.data.data;
  }

  static async getLodge(lodgeId: string): Promise<LodgeDetail> {
    const response = await apiClient.get<ApiResponse<LodgeDetail>>(`${BASE}/${lodgeId}`);
    return response.data.data;
  }

  // free beds only, limited to the wing of the given gender
  static async getFreeBeds(lodgeId: string, gender?: Wing): Promise<BedSlot[]> {
    const response = await apiClient.get<ApiResponse<BedSlot[]>>(`${BASE}/${lodgeId}/bed-slots`, {
      params: { gender },
    });
    return response.data.data;
  }

  // step 4: a signed admission code, valid for 30 minutes
  static async issuePasscode(lodgeId: string): Promise<PasscodeTicket> {
    const response = await apiClient.post<ApiResponse<PasscodeTicket>>(
      `${BASE}/${lodgeId}/bookings/passcode`,
    );
    return response.data.data;
  }
}
