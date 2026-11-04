import { useState } from "react";
import { Building2, Plus } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import CreateHouseDialog from "@/components/admin/family-houses/CreateHouseDialog";
import FamilyHouseAdminNav from "@/components/admin/family-houses/FamilyHouseAdminNav";
import HouseCard from "@/components/admin/family-houses/HouseCard";
import HouseFilters from "@/components/admin/family-houses/HouseFilters";
import HouseStats from "@/components/admin/family-houses/HouseStats";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/ui/pagintion";
import useHouseFilters from "@/hooks/admin/family-houses/custom/useHouseFilters";
import useGetAdminFamilyHouseStats from "@/hooks/admin/family-houses/queries/useGetAdminFamilyHouseStats";
import useGetAdminFamilyHouses from "@/hooks/admin/family-houses/queries/useGetAdminFamilyHouses";

// super admin: every family house, with counts and filters
export default function FamilyHouses() {
  const filters = useHouseFilters();
  const [creating, setCreating] = useState(false);
  const { data: stats } = useGetAdminFamilyHouseStats();
  const { data, isLoading, isError, isFetching, refetch } = useGetAdminFamilyHouses(filters.params);
  const houses = data?.data ?? [];

  return (
    <AdminShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FamilyHouseAdminNav />
          <Button className="bg-gradient-primary" size="sm" onClick={() => setCreating(true)}>
            <Plus /> New house
          </Button>
        </div>

        <HouseStats stats={stats} />

        <HouseFilters
          params={filters.params}
          searchInput={filters.searchInput}
          hasFilters={filters.hasFilters}
          onSearch={filters.setSearchInput}
          onFilter={filters.setFilter}
          onClear={filters.clear}
        />

        <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
          {houses.length === 0 ? (
            <EmptyState
              title={filters.hasFilters ? "No houses match your filters" : "No family houses yet"}
              hint={
                filters.hasFilters
                  ? undefined
                  : "Create one here, or approve an application from the review queue."
              }
              action={
                !filters.hasFilters && (
                  <Button size="sm" onClick={() => setCreating(true)}>
                    <Building2 /> Create the first house
                  </Button>
                )
              }
            />
          ) : (
            <ul className={`grid gap-3 sm:grid-cols-2 ${isFetching ? "opacity-70" : ""}`}>
              {houses.map((house) => (
                <li key={house.id}>
                  <HouseCard house={house} />
                </li>
              ))}
            </ul>
          )}
        </QueryState>

        <Pagination
          currentPage={filters.params.page ?? 1}
          totalPages={data?.meta.totalPages ?? 1}
          onPageChange={filters.setPage}
        />
      </div>

      <CreateHouseDialog open={creating} onClose={() => setCreating(false)} />
    </AdminShell>
  );
}
