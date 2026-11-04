import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Field from "@/components/family-house/common/Field";
import { onFormError } from "@/components/family-house/common/useServerErrors";
import useAdminFamilyHouseActions from "@/hooks/admin/family-houses/mutations/useAdminFamilyHouseActions";
import appToast from "@/lib/appToast";
import { toCreateHousePayload } from "@/lib/family-house/housePayloads";
import { createHouseSchema, type CreateHouseValues } from "@/schemas/familyHouseSchemas";
import type { AdminUserSummary } from "@/types/adminUser";
import AdminUserPicker from "./AdminUserPicker";
import HouseFormFields from "./HouseFormFields";

const EMPTY: CreateHouseValues = {
  name: "",
  fellowship: "",
  address: "",
  stateCode: "",
  lgaName: "",
  contactPhone: "",
  description: "",
  adminUserId: "",
};

// create a house and pick the buyer who will run it (they become its admin)
export default function CreateHouseDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { create } = useAdminFamilyHouseActions();
  const [admin, setAdmin] = useState<AdminUserSummary | null>(null);
  const form = useForm<CreateHouseValues>({
    resolver: zodResolver(createHouseSchema),
    defaultValues: EMPTY,
  });
  const {
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = form;

  const close = () => {
    reset(EMPTY);
    setAdmin(null);
    onClose();
  };

  const pickAdmin = (user: AdminUserSummary | null) => {
    setAdmin(user);
    setValue("adminUserId", user?.id ?? "", { shouldValidate: true });
  };

  const onSubmit = (values: CreateHouseValues) =>
    create.mutate(toCreateHousePayload(values), {
      onSuccess: (house) => {
        appToast({ title: "Family house created", description: `${house.name} is ready.` });
        close();
        navigate(`/admin/family-houses/${house.id}`);
      },
      onError: onFormError(setError),
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New family house</DialogTitle>
          <DialogDescription>
            The admin you choose becomes a family house admin and can set up the
            house's lodges. A user can run only one house.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <HouseFormFields />
            <Field label="House admin" error={errors.adminUserId?.message} required>
              <AdminUserPicker selected={admin} onSelect={pickAdmin} />
            </Field>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={create.isPending}>
                {create.isPending && <Loader2 className="animate-spin" />}
                Create house
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
