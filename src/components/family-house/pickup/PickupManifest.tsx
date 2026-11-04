import { ScanLine, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Pagination from "@/components/ui/pagintion";
import useBookingFilters from "@/hooks/family-house/custom/useBookingFilters";
import useExportManifest from "@/hooks/family-house/custom/useExportManifest";
import useGetBookings from "@/hooks/family-house/queries/useGetBookings";
import type { PickupBatch } from "@/types/familyHouse";
import BookingDossier from "../bookings/BookingDossier";
import PasscodeLookupDialog from "../bookings/PasscodeLookupDialog";
import QueryState, { EmptyState } from "../common/QueryState";
import SectionCard from "../common/SectionCard";
import ManifestRow from "./ManifestRow";

const selectClass = "h-10 px-3 text-sm border rounded-md bg-background w-full";

// "Corpers passenger manifest & gate checklist": only corpers who chose pickup
export default function PickupManifest({ lodgeId, batches }: { lodgeId: string; batches: PickupBatch[] }) {
  const filters = useBookingFilters(lodgeId, true);
  const { data, isLoading, isError, refetch, isPlaceholderData } = useGetBookings(filters.params);
  const { exportManifest, isExporting } = useExportManifest();
  const [scanning, setScanning] = useState(false);
  const list = data?.data ?? [];

  return (
    <SectionCard
      title="Corpers passenger manifest & gate checklist"
      description={data ? `${data.meta.totalItems} registered for pickup` : undefined}
      action={
        <>
          <Button size="sm" variant="outline" onClick={() => setScanning(true)}><ScanLine /> Scan passcode</Button>
          <Button size="sm" variant="outline" disabled={isExporting} onClick={() => exportManifest(filters.params)}>Export CSV</Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
            <Input className="pl-9" value={filters.searchInput} onChange={(e) => filters.setSearchInput(e.target.value)} placeholder="Search name, state code" aria-label="Search manifest" />
          </div>
          <select className={selectClass} value={filters.params.pickupBatchId ?? ""} onChange={(e) => filters.setFilter("batch", e.target.value)} aria-label="Trip">
            <option value="">All trips</option>
            {batches.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
          <select className={selectClass} value={filters.params.transitStatus ?? ""} onChange={(e) => filters.setFilter("transit", e.target.value)} aria-label="Transit status">
            <option value="">Any transit status</option>
            <option value="awaiting">Awaiting</option>
            <option value="at_gate">At gate</option>
            <option value="boarded">On bus</option>
            <option value="arrived">Arrived</option>
          </select>
        </div>

        <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
          {list.length === 0 ? (
            <EmptyState title={filters.hasFilters ? "No corpers match these filters" : "Nobody has chosen pickup yet"} />
          ) : (
            <div className={`space-y-2 ${isPlaceholderData ? "opacity-60" : ""}`}>
              {list.map((b) => (
                <ManifestRow key={b.id} booking={b} active={b.id === filters.selectedId} onOpen={() => filters.select(b.id)} />
              ))}
            </div>
          )}
        </QueryState>

        <Pagination currentPage={filters.params.page ?? 1} totalPages={data?.meta.totalPages ?? 1} onPageChange={filters.setPage} />
      </div>

      <BookingDossier bookingId={filters.selectedId} onClose={() => filters.select(null)} />
      <PasscodeLookupDialog open={scanning} onClose={() => setScanning(false)} onOpenBooking={filters.select} />
    </SectionCard>
  );
}
