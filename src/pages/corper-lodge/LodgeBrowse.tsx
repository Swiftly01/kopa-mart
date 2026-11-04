import { useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Pagination from "@/components/ui/pagintion";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/utils";
import LodgeCardItem from "@/components/corper-lodge/browse/LodgeCardItem";
import LodgeHeader from "@/components/corper-lodge/common/LodgeHeader";
import { EmptyState } from "@/components/family-house/common/QueryState";
import useActiveBooking from "@/hooks/corper-lodge/custom/useActiveBooking";
import useBrowseLodges from "@/hooks/corper-lodge/queries/useBrowseLodges";
import type { Wing } from "@/types/familyHouse";

const PAGE_SIZE = 9;
const GENDERS: { value: Wing | ""; label: string }[] = [
  { value: "", label: "Any wing" },
  { value: "male", label: "Brothers" },
  { value: "female", label: "Sisters" },
];

// /lodges: published family houses and lodges with room, filters live in the URL
export default function LodgeBrowse() {
  const [params, setParams] = useSearchParams();
  const gender = (params.get("gender") as Wing) || "";
  const hasPickup = params.get("hasPickup") === "true";
  const search = params.get("search") || "";
  const page = Math.max(1, Number(params.get("page") || "1"));
  const [searchInput, setSearchInput] = useState(search);

  const { booking: active } = useActiveBooking();
  const { data, isLoading } = useBrowseLodges({
    gender: gender || undefined,
    hasPickup: hasPickup || undefined,
    search: search || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const setParam = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.set("page", "1");
      return next;
    });

  const lodges = data?.data ?? [];

  return (
    <div className="max-w-5xl px-4 pt-6 pb-8 mx-auto space-y-5">
      <LodgeHeader
        title="Corpers' Lodge & Family Houses"
        subtitle="Find a fellowship family house near camp and reserve your bed. You can hold one booking at a time."
      />

      {active && (
        <div className="flex flex-col gap-2 p-3 text-xs border rounded-xl sm:flex-row sm:items-center sm:justify-between bg-primary/5">
          <p>You already have an active booking at <strong>{active.lodge.name}</strong>. Cancel it first to apply elsewhere.</p>
          <Link to={`/my-lodge/${active.id}`} className="font-semibold text-primary">View my booking</Link>
        </div>
      )}

      <div className="space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam("search", searchInput.trim());
          }}
          className="relative"
        >
          <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
          <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by name, area or landmark" className="pl-9" />
        </form>
        <div className="flex flex-wrap gap-2">
          {GENDERS.map((option) => (
            <Chip key={option.label} active={gender === option.value} onClick={() => setParam("gender", option.value)}>
              {option.label}
            </Chip>
          ))}
          <Chip active={hasPickup} onClick={() => setParam("hasPickup", hasPickup ? "" : "true")}>Camp pickup</Chip>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      ) : lodges.length === 0 ? (
        <EmptyState title="No lodges match" hint="Try another wing or clear the search." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lodges.map((lodge) => <LodgeCardItem key={lodge.id} lodge={lodge} bookingId={active?.id} />)}
        </div>
      )}

      <Pagination currentPage={data?.meta.currentPage ?? 1} totalPages={data?.meta.totalPages ?? 1} onPageChange={(p) => setParam("page", String(p))} />
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn("px-3 py-1.5 text-xs rounded-full border", active ? "bg-primary text-primary-foreground border-primary" : "hover:border-primary/40")}
    >
      {children}
    </button>
  );
}
