import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, FileText, Home, MapPin, Pencil, Phone, Power, Users } from "lucide-react";
import { format } from "date-fns";
import { AdminShell } from "@/components/AdminShell";
import EditHouseDialog from "@/components/admin/family-houses/EditHouseDialog";
import FamilyHouseAdminNav from "@/components/admin/family-houses/FamilyHouseAdminNav";
import HouseAdminCard from "@/components/admin/family-houses/HouseAdminCard";
import ConfirmDialog from "@/components/family-house/common/ConfirmDialog";
import QueryState from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import { Button } from "@/components/ui/button";
import DetailRow from "@/components/ui/detailRow";
import useAdminFamilyHouseActions from "@/hooks/admin/family-houses/mutations/useAdminFamilyHouseActions";
import useGetAdminFamilyHouse from "@/hooks/admin/family-houses/queries/useGetAdminFamilyHouse";
import appToast from "@/lib/appToast";
import { HOUSE_ACTIVITY } from "@/lib/family-house/statusStyles";

// super admin: one house, its details and its admin
export default function FamilyHouseDetail() {
  const { houseId } = useParams<{ houseId: string }>();
  const { data: house, isLoading, isError, refetch } = useGetAdminFamilyHouse(houseId);
  const { update } = useAdminFamilyHouseActions();
  const [editing, setEditing] = useState(false);
  const [toggling, setToggling] = useState(false);

  const toggleActive = () =>
    house &&
    update.mutate(
      { houseId: house.id, payload: { isActive: !house.isActive } },
      {
        onSuccess: (updated) => {
          appToast({ title: updated.isActive ? "House activated" : "House deactivated" });
          setToggling(false);
        },
        onError: (error) => {
          setToggling(false);
          onActionError(error);
        },
      },
    );

  return (
    <AdminShell>
      <div className="space-y-4">
        <FamilyHouseAdminNav />
        <Link to="/admin/family-houses" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground w-fit">
          <ArrowLeft className="size-4" /> All houses
        </Link>

        <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
          {house && (
            <>
              <header className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between card-listing !transform-none">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex items-center justify-center size-12 rounded-xl bg-gradient-primary text-primary-foreground shrink-0">
                    <Building2 className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h1 className="text-lg font-bold truncate">{house.name}</h1>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <StatusBadge style={HOUSE_ACTIVITY[house.isActive ? "active" : "inactive"]} />
                      {house.fellowship && (
                        <span className="text-xs text-muted-foreground">{house.fellowship}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                    <Pencil /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={house.isActive ? "text-destructive" : undefined}
                    onClick={() => setToggling(true)}
                  >
                    <Power /> {house.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </header>

              <div className="grid gap-4 lg:grid-cols-2">
                <SectionCard icon={Home} title="House details">
                  <DetailRow icon={MapPin} label="Address">
                    <p>{house.address ?? "Not set"}</p>
                    {(house.lgaName || house.stateName) && (
                      <p className="text-xs text-muted-foreground">
                        {[house.lgaName, house.stateName].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </DetailRow>
                  <DetailRow icon={Phone} label="Contact phone">
                    {house.contactPhone ? (
                      <a href={`tel:${house.contactPhone}`} className="hover:underline">
                        {house.contactPhone}
                      </a>
                    ) : (
                      "Not set"
                    )}
                  </DetailRow>
                  <DetailRow icon={Users} label="Lodges">
                    {house.lodgeCount} {house.lodgeCount === 1 ? "lodge" : "lodges"} (archived lodges are not counted)
                  </DetailRow>
                  <DetailRow icon={FileText} label="Description">
                    <p className="whitespace-pre-line">{house.description ?? "Not set"}</p>
                  </DetailRow>
                  <p className="pt-3 text-[11px] text-muted-foreground">
                    Created {format(new Date(house.createdAt), "d MMM yyyy")}
                  </p>
                </SectionCard>

                <HouseAdminCard house={house} />
              </div>

              <EditHouseDialog house={house} open={editing} onClose={() => setEditing(false)} />
              <ConfirmDialog
                open={toggling}
                title={house.isActive ? "Deactivate this house?" : "Activate this house?"}
                description={
                  house.isActive
                    ? "Its admin is blocked from the dashboard and its lodges are hidden from corpers until you activate it again."
                    : "Its admin can use the dashboard again and its published lodges become visible to corpers."
                }
                confirmLabel={house.isActive ? "Deactivate" : "Activate"}
                destructive={house.isActive}
                isLoading={update.isPending}
                onConfirm={toggleActive}
                onClose={() => setToggling(false)}
              />
            </>
          )}
        </QueryState>
      </div>
    </AdminShell>
  );
}
