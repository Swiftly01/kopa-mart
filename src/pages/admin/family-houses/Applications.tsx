import { Search } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import ApplicationCard from "@/components/admin/family-house-applications/ApplicationCard";
import FamilyHouseAdminNav from "@/components/admin/family-houses/FamilyHouseAdminNav";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import { Input } from "@/components/ui/input";
import Pagination from "@/components/ui/pagintion";
import useApplicationFilters from "@/hooks/admin/family-house-applications/custom/useApplicationFilters";
import useGetApplicationStats from "@/hooks/admin/family-house-applications/queries/useGetApplicationStats";
import useGetApplications from "@/hooks/admin/family-house-applications/queries/useGetApplications";
import { APPLICATION_STATUS } from "@/lib/family-house/statusStyles";
import { cn } from "@/lib/utils/utils";
import type { ApplicationStatus } from "@/types/familyHouseApplication";

const TABS: ApplicationStatus[] = ["pending", "approved", "rejected"];

// super admin: the review queue (pending ones oldest first, so it is worked in order)
export default function Applications() {
  const filters = useApplicationFilters();
  const { data: stats } = useGetApplicationStats();
  const { data, isLoading, isError, isFetching, refetch } = useGetApplications(filters.params);
  const applications = data?.data ?? [];

  return (
    <AdminShell>
      <div className="space-y-4">
        <FamilyHouseAdminNav />
        <h1 className="text-lg font-bold">Applications</h1>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => filters.setStatus(tab)}
              className={cn(
                "px-3 py-1.5 text-sm rounded-full",
                tab === filters.status ? "bg-primary text-primary-foreground" : "bg-secondary",
              )}
            >
              {APPLICATION_STATUS[tab].label}
              {stats?.[tab] !== undefined && ` (${stats[tab]})`}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
          <Input
            value={filters.searchInput}
            onChange={(e) => filters.setSearchInput(e.target.value)}
            placeholder="Search house name, applicant name or email"
            className="pl-9"
            aria-label="Search applications"
          />
        </div>

        <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
          {applications.length === 0 ? (
            <EmptyState
              title={
                filters.params.search
                  ? "No applications match your search"
                  : `No ${filters.status} applications`
              }
              hint={filters.status === "pending" && !filters.params.search ? "The queue is clear." : undefined}
            />
          ) : (
            <ul className={`grid gap-3 sm:grid-cols-2 ${isFetching ? "opacity-70" : ""}`}>
              {applications.map((application) => (
                <li key={application.id}>
                  <ApplicationCard application={application} />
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
    </AdminShell>
  );
}
