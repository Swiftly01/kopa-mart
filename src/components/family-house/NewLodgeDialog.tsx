import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import useLodgeActions from "@/hooks/family-house/mutations/useLodgeActions";
import appToast from "@/lib/appToast";
import { newLodgeSchema, type NewLodgeValues } from "@/schemas/lodgeSchemas";
import Field from "./common/Field";
import { onFormError } from "./common/useServerErrors";

// the two required fields; everything else is filled in the setup wizard
export default function NewLodgeDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { create } = useLodgeActions();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<NewLodgeValues>({
    resolver: zodResolver(newLodgeSchema),
    defaultValues: { name: "", address: "" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = (values: NewLodgeValues) =>
    create.mutate(values, {
      onSuccess: (lodge) => {
        appToast({ title: "Lodge saved as draft", description: "Continue with the setup." });
        close();
        navigate(`/family-house/lodges/${lodge.id}/setup`);
      },
      onError: onFormError(setError),
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>New lodge</DialogTitle>
          <DialogDescription>
            It is saved as a draft. You publish it after the five setup steps.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Lodge name" htmlFor="lodge-name" error={errors.name?.message} required>
            <Input id="lodge-name" {...register("name")} />
          </Field>
          <Field label="Physical address" htmlFor="lodge-address" error={errors.address?.message} required>
            <Textarea id="lodge-address" rows={3} {...register("address")} />
          </Field>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={create.isPending}>
              {create.isPending && <Loader2 className="animate-spin" />}
              Create draft
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
