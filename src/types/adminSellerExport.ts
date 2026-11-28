// Optional filters accepted by the seller export endpoint
export interface ExportSellersParams {
  search?: string;
  status?: string;
  verificationStatus?: string;
  startDate?: string;
  endDate?: string;
}
