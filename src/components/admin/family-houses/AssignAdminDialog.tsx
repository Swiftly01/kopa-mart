import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import useAdminFamilyHouseActions from "@/hooks/admin/family-houses/mutations/useAdminFamilyHouseActions";
import appToast from "@/lib/appToast";
import { adminFullName } from "@/lib/family-house/housePayloads";
import type { AdminUserSummary } from "@/types/adminUser";
import type { AdminFamilyHouse } from "@/types/familyHouseAdmin";
import AdminUserPicker from "./AdminUserPicker";

// assign the first admin of a house, or replace the current one
export default function AssignAdminDialog({
  house,
  open,
  onClose,
}: {
  house: AdminFamilyHouse;
  open: boolean;
  onClose: () => void;
}) {
  const { assignAdmin } = useAdminFamilyHouseActions();
  const [selected, setSelected] = useState<AdminUserSummary | null>(null);

  const close = () => {
    setSelected(null);
    onClose();
  };

  const confirm = () =>
    selected &&
    assignAdmin.mutate(
      { houseId: house.id, userId: selected.id },
      {
        onSuccess: () => {
          appToast({
            title: "Admin assigned",
            description: `${adminFullName(selected)} now runs ${house.name} and has been notified.`,
          });
          close();
        },
        onError: onActionError,
      },
    );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>{house.admin ? "Replace the admin" : "Assign an admin"}</DialogTitle>
          <DialogDescription>
            {house.admin
              ? `${adminFullName(house.admin)} goes back to buyer. The new admin is notified.`
              : "The chosen buyer becomes the family house admin and is notified."}
          </DialogDescription>
        </DialogHeader>
        <AdminUserPicker selected={selected} onSelect={setSelected} />
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="flex-1" onClick={close}>
            Cancel
          </Button>
          <Button className="flex-1" disabled={!selected || assignAdmin.isPending} onClick={confirm}>
            {assignAdmin.isPending && <Loader2 className="animate-spin" />}
            {house.admin ? "Replace admin" : "Assign admin"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
