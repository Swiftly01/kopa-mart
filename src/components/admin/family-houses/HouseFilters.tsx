import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useStates from "@/hooks/locations/queries/useStates";
import { cn } from "@/lib/utils/utils";
import type { AdminFamilyHouseListParams } from "@/types/familyHouseAdmin";

const ACTIVITY_CHIPS = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];
const ADMIN_CHIPS = [
  { value: "", label: "Any admin" },
  { value: "true", label: "Has admin" },
  { value: "false", label: "Needs admin" },
];

const chip = (active: boolean) =>
  cn(
    "px-3 py-1.5 text-sm rounded-full",
    active ? "bg-primary text-primary-foreground" : "bg-secondary",
  );

// search by name, active / admin chips and a state filter
export default function HouseFilters({
  params,
  searchInput,
  hasFilters,
  onSearch,
  onFilter,
  onClear,
}: {
  params: AdminFamilyHouseListParams;
  searchInput: string;
  hasFilters: boolean;
  onSearch: (value: string) => void;
  onFilter: (key: string, value: string) => void;
  onClear: () => void;
}) {
  const { data: statesData } = useStates();
  const active = params.isActive === undefined ? "" : String(params.isActive);
  const admin = params.hasAdmin === undefined ? "" : String(params.hasAdmin);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search by house name"
            className="pl-9"
            aria-label="Search houses"
          />
        </div>
        <select
          value={params.stateCode ?? ""}
          onChange={(e) => onFilter("state", e.target.value)}
          className="w-full h-10 px-3 text-sm border rounded-md sm:w-48 bg-background"
          aria-label="Filter by state"
        >
          <option value="">All states</option>
          {(statesData?.data ?? []).map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ACTIVITY_CHIPS.map((c) => (
          <button key={c.value} onClick={() => onFilter("active", c.value)} className={chip(c.value === active)}>
            {c.label}
          </button>
        ))}
        <span className="w-px h-5 bg-border" aria-hidden />
        {ADMIN_CHIPS.map((c) => (
          <button key={c.value} onClick={() => onFilter("admin", c.value)} className={chip(c.value === admin)}>
            {c.label}
          </button>
        ))}
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}
