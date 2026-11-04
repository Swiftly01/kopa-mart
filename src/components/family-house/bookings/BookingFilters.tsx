import { Download, Megaphone, ScanLine, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/utils";
import type { PickupBatch } from "@/types/familyHouse";
import type { BookingListParams } from "@/types/familyHouseBooking";

const STATUS_CHIPS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "checked_in", label: "Checked in" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const selectClass = "h-10 px-3 text-sm border rounded-md bg-background w-full";

// search, status chips, wing and trip filters, and the desk's action buttons
export default function BookingFilters({
  params,
  searchInput,
  batches,
  isExporting,
  onSearch,
  onFilter,
  onExport,
  onBroadcast,
  onManual,
  onScan,
}: {
  params: BookingListParams;
  searchInput: string;
  batches: PickupBatch[];
  isExporting: boolean;
  onSearch: (value: string) => void;
  onFilter: (key: string, value: string) => void;
  onExport: () => void;
  onBroadcast: () => void;
  onManual: () => void;
  onScan: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search name, state code or passcode"
            className="pl-9"
            aria-label="Search corpers"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
          <Button variant="outline" onClick={onScan}><ScanLine /> Scan</Button>
          <Button variant="outline" onClick={onExport} disabled={isExporting}><Download /> Export</Button>
          <Button variant="outline" onClick={onBroadcast}><Megaphone /> Broadcast</Button>
          <Button onClick={onManual}><UserPlus /> Manual entry</Button>
        </div>
      </div>

      <div className="flex gap-2 pb-1 overflow-x-auto no-scrollbar">
        {STATUS_CHIPS.map((chip) => (
          <button
            key={chip.value}
            onClick={() => onFilter("status", chip.value)}
            className={cn(
              "px-3 py-1.5 text-sm rounded-full shrink-0",
              (params.status ?? "") === chip.value ? "bg-primary text-primary-foreground" : "bg-secondary",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:max-w-md">
        <select className={selectClass} value={params.wing ?? ""} onChange={(e) => onFilter("wing", e.target.value)} aria-label="Wing">
          <option value="">All wings</option>
          <option value="male">Brothers wing</option>
          <option value="female">Sisters wing</option>
          <option value="unassigned">Unassigned</option>
        </select>
        <select className={selectClass} value={params.pickupBatchId ?? ""} onChange={(e) => onFilter("batch", e.target.value)} aria-label="Transit batch">
          <option value="">All trips</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
