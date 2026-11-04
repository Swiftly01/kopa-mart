import { useState } from "react";
import { Mail, UserCog } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/family-house/common/ConfirmDialog";
import { EmptyState } from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import useAdminFamilyHouseActions from "@/hooks/admin/family-houses/mutations/useAdminFamilyHouseActions";
import appToast from "@/lib/appToast";
import { adminFullName } from "@/lib/family-house/housePayloads";
import { initialsOf } from "@/lib/family-house/time";
import type { AdminFamilyHouse } from "@/types/familyHouseAdmin";
import AssignAdminDialog from "./AssignAdminDialog";

// who runs the house, with replace / remove
export default function HouseAdminCard({ house }: { house: AdminFamilyHouse }) {
  const { removeAdmin } = useAdminFamilyHouseActions();
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { admin } = house;

  const remove = () =>
    removeAdmin.mutate(house.id, {
      onSuccess: () => {
        appToast({ title: "Admin removed", description: "They are a buyer again." });
        setRemoving(false);
      },
      onError: onActionError,
    });

  return (
    <SectionCard icon={UserCog} title="House admin" description="The exco member who manages this house's lodges.">
      {admin ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-11">
              <AvatarFallback>{initialsOf(adminFullName(admin))}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{adminFullName(admin)}</p>
              <a
                href={`mailto:${admin.email}`}
                className="flex items-center gap-1 text-xs truncate text-muted-foreground hover:text-foreground"
              >
                <Mail className="size-3 shrink-0" /> {admin.email}
              </a>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setAssigning(true)}>
              Replace admin
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => setRemoving(true)}
            >
              Remove admin
            </Button>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No admin yet"
          hint="Until someone is assigned, nobody can manage this house's lodges."
          action={<Button size="sm" onClick={() => setAssigning(true)}>Assign admin</Button>}
        />
      )}

      <AssignAdminDialog house={house} open={assigning} onClose={() => setAssigning(false)} />
      <ConfirmDialog
        open={removing}
        title="Remove the admin?"
        description={`${admin ? adminFullName(admin) : "The admin"} goes back to buyer and loses access to this house. You can assign someone else afterwards.`}
        confirmLabel="Remove admin"
        destructive
        isLoading={removeAdmin.isPending}
        onConfirm={remove}
        onClose={() => setRemoving(false)}
      />
    </SectionCard>
  );
}
