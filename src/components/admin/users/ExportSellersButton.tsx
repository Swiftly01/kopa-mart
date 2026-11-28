import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useExportSellersPdf } from "@/hooks/admin/users/mutations/useExportSellersPdf";
import { ExportSellersParams } from "@/types/adminSellerExport";

interface ExportSellersButtonProps {
  filters?: ExportSellersParams;
}

export const ExportSellersButton = ({ filters = {} }: ExportSellersButtonProps) => {
  const { mutate, isPending } = useExportSellersPdf();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => mutate(filters)}
      className="h-9 gap-2"
    >
      {/* Spinner while the PDF is being generated */}
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Download className="size-4" />
      )}
      {isPending ? "Exporting..." : "Export sellers"}
    </Button>
  );
};
