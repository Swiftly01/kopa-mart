import { Link } from "react-router-dom";
import { Building2, Home, MapPin, UserX } from "lucide-react";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import { adminFullName } from "@/lib/family-house/housePayloads";
import { HOUSE_ACTIVITY } from "@/lib/family-house/statusStyles";
import type { AdminFamilyHouse } from "@/types/familyHouseAdmin";

// one row of the house list; opens the house
export default function HouseCard({ house }: { house: AdminFamilyHouse }) {
  const place = [house.lgaName, house.stateName].filter(Boolean).join(", ");
  return (
    <Link to={`/admin/family-houses/${house.id}`} className="flex gap-3 p-3 card-listing">
      <span className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary shrink-0">
        <Building2 className="size-5" />
      </span>
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-sm font-medium truncate">{house.name}</p>
        <p className="flex items-center gap-1 text-xs truncate text-muted-foreground">
          {place && <MapPin className="size-3 shrink-0" />}
          {[place, house.fellowship].filter(Boolean).join(" · ") || "No location yet"}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge style={HOUSE_ACTIVITY[house.isActive ? "active" : "inactive"]} />
          {!house.admin && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium bg-warning/15 text-warning">
              <UserX className="size-3" /> Needs an admin
            </span>
          )}
        </div>
        <p className="flex items-center gap-3 text-[11px] text-muted-foreground">
          {house.admin && <span className="truncate">Admin: {adminFullName(house.admin)}</span>}
          <span className="flex items-center gap-1 shrink-0">
            <Home className="size-3" /> {house.lodgeCount} {house.lodgeCount === 1 ? "lodge" : "lodges"}
          </span>
        </p>
      </div>
    </Link>
  );
}
