import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BedDouble, Bus, ImageOff, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Pagination from "@/components/ui/pagintion";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyLodges from "@/components/family-house/EmptyLodges";
import NewLodgeDialog from "@/components/family-house/NewLodgeDialog";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import useGetLodges from "@/hooks/family-house/queries/useGetLodges";
import { AVAILABILITY, LODGE_STATUS } from "@/lib/family-house/statusStyles";
import { formatNaira } from "@/lib/utils/formatNaira";
import type { LodgeStatus } from "@/types/familyHouse";

const PAGE_SIZE = 10;
const FILTERS: { value: LodgeStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "unpublished", label: "Unpublished" },
];

// the lodges of the house: pick one to manage, or start a new draft
export default function Lodges() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = (searchParams.get("status") as LodgeStatus) || "";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const search = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(search);
  const [creating, setCreating] = useState(false);

  const { data, isLoading, isFetching } = useGetLodges({
    status: status || undefined,
    search: search || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const lodges = data?.data ?? [];

  const setParam = (key: string, value: string) =>
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.set("page", "1");
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-bold">Lodges</h1>
        <Button className="bg-gradient-primary" size="sm" onClick={() => setCreating(true)}>
          <Plus /> New lodge
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setParam("status", f.value)}
            className={`px-3 py-1.5 text-sm rounded-full ${
              f.value === status ? "bg-primary text-primary-foreground" : "bg-secondary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Input
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && setParam("search", searchInput)}
        placeholder="Search by name and press Enter"
      />

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : lodges.length === 0 ? (
        <EmptyLodges filtered={Boolean(status || search)} onCreate={() => setCreating(true)} />
      ) : (
        <ul className={`grid gap-3 sm:grid-cols-2 ${isFetching ? "opacity-70" : ""}`}>
          {lodges.map((lodge) => (
            <li key={lodge.id}>
              <Link
                to={`/family-house/lodges/${lodge.id}/${lodge.status === "draft" ? "setup" : "bookings"}`}
                className="flex gap-3 p-3 card-listing"
              >
                <div className="flex items-center justify-center overflow-hidden rounded-lg size-20 shrink-0 bg-secondary text-muted-foreground">
                  {lodge.coverImage ? (
                    <img
                      src={lodge.coverImage.thumbnailUrl ?? lodge.coverImage.url}
                      alt=""
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <ImageOff className="size-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-medium truncate">{lodge.name}</p>
                  <p className="text-xs truncate text-muted-foreground">
                    {[lodge.lgaName, lodge.stateName].filter(Boolean).join(", ") || lodge.address}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge style={LODGE_STATUS[lodge.status]} />
                    {lodge.status === "published" && (
                      <StatusBadge style={AVAILABILITY[lodge.availability]} />
                    )}
                  </div>
                  <p className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    {lodge.bedSlotsEnabled && (
                      <span className="flex items-center gap-1">
                        <BedDouble className="size-3" />
                        {lodge.beds.available}/{lodge.beds.total}
                      </span>
                    )}
                    {lodge.hasPickup && (
                      <span className="flex items-center gap-1">
                        <Bus className="size-3" /> Pickup
                      </span>
                    )}
                    <span>{lodge.pricePerBed ? `${formatNaira(lodge.pricePerBed)}/bed` : "Free"}</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        currentPage={page}
        totalPages={data?.meta.totalPages ?? 1}
        onPageChange={(next) => setParam("page", String(next))}
      />

      <NewLodgeDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
