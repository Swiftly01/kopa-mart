import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";
import { ExportSellersParams } from "@/types/adminSellerExport";

export class AdminSellerExportService {
  // Request the sellers report as a PDF blob
  static async exportSellersPdf(params: ExportSellersParams = {}): Promise<Blob> {
    const response = await apiClient.get<Blob>(
      `${apiBaseUrl}/api/v1/admin/sellers/export/pdf`,
      { params, responseType: "blob" },
    );

    return response.data;
  }
}
