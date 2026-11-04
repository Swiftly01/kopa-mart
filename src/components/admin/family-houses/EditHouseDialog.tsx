import { useEffect } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { onFormError } from "@/components/family-house/common/useServerErrors";
import useAdminFamilyHouseActions from "@/hooks/admin/family-houses/mutations/useAdminFamilyHouseActions";
import useStateCodeByName from "@/hooks/locations/custom/useStateCodeByName";
import appToast from "@/lib/appToast";
import { houseToEditValues, toUpdateHousePayload } from "@/lib/family-house/housePayloads";
import { editHouseSchema, type EditHouseValues } from "@/schemas/familyHouseSchemas";
import type { AdminFamilyHouse } from "@/types/familyHouseAdmin";
import HouseFormFields from "./HouseFormFields";

// edit a house; switching it off blocks its admin and hides its lodges from corpers
export default function EditHouseDialog({
  house,
  open,
  onClose,
}: {
  house: AdminFamilyHouse;
  open: boolean;
  onClose: () => void;
}) {
  const { update } = useAdminFamilyHouseActions();
  const stateCode = useStateCodeByName(house.stateName);
  const form = useForm<EditHouseValues>({
    resolver: zodResolver(editHouseSchema),
    defaultValues: houseToEditValues(house),
  });
  const { control, handleSubmit, reset, setError, watch } = form;

  // refill from the latest house each time the dialog opens; the state code
  // arrives once the states list has loaded
  useEffect(() => {
    if (open) reset({ ...houseToEditValues(house), stateCode });
  }, [open, house, stateCode, reset]);

  const onSubmit = (values: EditHouseValues) =>
    update.mutate(
      { houseId: house.id, payload: toUpdateHousePayload(values) },
      {
        onSuccess: () => {
          appToast({ title: "House updated" });
          onClose();
        },
        onError: onFormError(setError),
      },
    );

  const switchingOff = house.isActive && !watch("isActive");

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit family house</DialogTitle>
          <DialogDescription>Update the house details or switch it on or off.</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <HouseFormFields />
            <div className="flex items-center justify-between gap-4 p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">House is active</p>
                <p className="text-xs text-muted-foreground">
                  When off, the admin is blocked from the dashboard and the house's lodges are hidden from corpers.
                </p>
              </div>
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="House is active" />
                )}
              />
            </div>
            {switchingOff && (
              <p className="p-3 text-xs border rounded-lg border-warning/40 bg-warning/10">
                Saving will deactivate this house straight away.
              </p>
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={update.isPending}>
                {update.isPending && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
