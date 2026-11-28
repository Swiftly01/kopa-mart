import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { AdminSellerExportService } from "@/services/adminSellerExportService";
import { ExportSellersParams } from "@/types/adminSellerExport";
import { downloadBlob } from "@/lib/utils/downloadFile";
import { handleAxiosError } from "@/lib/utils/errors/errorHandler";
import appToast from "@/lib/appToast";

export const useExportSellersPdf = () => {
  return useMutation({
    mutationFn: (params: ExportSellersParams) =>
      AdminSellerExportService.exportSellersPdf(params),

    // Save the PDF and let the admin know
    onSuccess: (blob) => {
      const date = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `sellers-report-${date}.pdf`);
      appToast({ title: "Sellers report downloaded" });
    },

    // Reuse the shared axios error handler
    onError: (error: AxiosError) => handleAxiosError(error),
  });
};
