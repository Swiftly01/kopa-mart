import { useState } from "react";
import BookingDossier from "@/components/family-house/bookings/BookingDossier";
import BookingFilters from "@/components/family-house/bookings/BookingFilters";
import BookingRow, { BookingTableHead } from "@/components/family-house/bookings/BookingRow";
import BroadcastDialog from "@/components/family-house/bookings/BroadcastDialog";
import DeskSummary from "@/components/family-house/bookings/DeskSummary";
import ManualEntryDialog from "@/components/family-house/bookings/ManualEntryDialog";
import PasscodeLookupDialog from "@/components/family-house/bookings/PasscodeLookupDialog";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/ui/pagintion";
import useBookingFilters from "@/hooks/family-house/custom/useBookingFilters";
import useExportManifest from "@/hooks/family-house/custom/useExportManifest";
import useLodgeContext from "@/hooks/family-house/custom/useLodgeContext";
import useGetBookings from "@/hooks/family-house/queries/useGetBookings";
import useGetBookingSummary from "@/hooks/family-house/queries/useGetBookingSummary";
import { Users } from "lucide-react";

// Bookings & Corpers: the verification desk (stats, roster, dossier, broadcast, export)
export default function LodgeBookings() {
  const { lodge } = useLodgeContext();
  const filters = useBookingFilters(lodge.id);
  const summary = useGetBookingSummary(lodge.id);
  const bookings = useGetBookings(filters.params);
  const { exportManifest, isExporting } = useExportManifest();
  const [broadcasting, setBroadcasting] = useState(false);
  const [manual, setManual] = useState(false);
  const [scanning, setScanning] = useState(false);

  const list = bookings.data?.data ?? [];
  const meta = bookings.data?.meta;

  return (
    <div className="space-y-4">
      {summary.data && <DeskSummary summary={summary.data} />}

      <SectionCard
        icon={Users}
        title="Registered corpers roster"
        description={meta ? `Showing ${list.length} of ${meta.totalItems} records` : undefined}
      >
        <div className="space-y-4">
          <BookingFilters
            params={filters.params}
            searchInput={filters.searchInput}
            batches={lodge.pickup.batches}
            isExporting={isExporting}
            onSearch={filters.setSearchInput}
            onFilter={filters.setFilter}
            onExport={() => exportManifest(filters.params)}
            onBroadcast={() => setBroadcasting(true)}
            onManual={() => setManual(true)}
            onScan={() => setScanning(true)}
          />

          <QueryState isLoading={bookings.isLoading} isError={bookings.isError} onRetry={bookings.refetch}>
            {list.length === 0 ? (
              <EmptyState
                title={filters.hasFilters ? "No corpers match these filters" : "No bookings yet"}
                hint={filters.hasFilters ? undefined : "Bookings appear here as corpers reserve beds."}
                action={filters.hasFilters ? <Button variant="outline" size="sm" onClick={filters.clear}>Clear filters</Button> : undefined}
              />
            ) : (
              <div className={`space-y-2 ${bookings.isPlaceholderData ? "opacity-60" : ""}`}>
                <BookingTableHead />
                {list.map((booking) => (
                  <BookingRow
                    key={booking.id}
                    booking={booking}
                    active={booking.id === filters.selectedId}
                    onOpen={() => filters.select(booking.id)}
                  />
                ))}
              </div>
            )}
          </QueryState>

          <Pagination currentPage={filters.params.page ?? 1} totalPages={meta?.totalPages ?? 1} onPageChange={filters.setPage} />
        </div>
      </SectionCard>

      <BookingDossier bookingId={filters.selectedId} onClose={() => filters.select(null)} />
      <BroadcastDialog open={broadcasting} lodgeId={lodge.id} batches={lodge.pickup.batches} onClose={() => setBroadcasting(false)} />
      <ManualEntryDialog open={manual} lodge={lodge} onClose={() => setManual(false)} />
      <PasscodeLookupDialog open={scanning} onClose={() => setScanning(false)} onOpenBooking={filters.select} />
    </div>
  );
}
