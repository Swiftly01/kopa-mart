import { useState } from "react";
import type { AxiosError } from "axios";
import appToast from "@/lib/appToast";
import { handleAxiosError } from "@/lib/utils/errors/errorHandler";
import { LodgeBookingService } from "@/services/family-house/lodgeBookingService";
import type { BookingListParams } from "@/types/familyHouseBooking";

// downloads the roster as lodge-manifest.csv with the filters currently applied
export default function useExportManifest() {
  const [isExporting, setIsExporting] = useState(false);

  const exportManifest = async (params: BookingListParams) => {
    setIsExporting(true);
    try {
      const { page: _page, limit: _limit, ...filters } = params;
      const blob = await LodgeBookingService.exportManifest(filters);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "lodge-manifest.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      appToast({ title: "Manifest downloaded" });
    } catch (error) {
      handleAxiosError(error as AxiosError);
    } finally {
      setIsExporting(false);
    }
  };

  return { exportManifest, isExporting };
}
