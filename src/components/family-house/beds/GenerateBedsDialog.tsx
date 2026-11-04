import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import useBedSlotActions from "@/hooks/family-house/mutations/useBedSlotActions";
import appToast from "@/lib/appToast";
import { generateBedsSchema, type GenerateBedsValues } from "@/schemas/lodgeSchemas";
import Field from "../common/Field";
import { onFormError } from "../common/useServerErrors";

// "Auto-Calculate": creates numbered beds in bulk (odd = lower, even = upper)
export default function GenerateBedsDialog({
  open,
  lodgeId,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  onClose: () => void;
}) {
  const { generate } = useBedSlotActions(lodgeId);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<GenerateBedsValues>({
    resolver: zodResolver(generateBedsSchema),
    defaultValues: { maleCount: "16", femaleCount: "16" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = (v: GenerateBedsValues) =>
    generate.mutate(
      { maleCount: Number(v.maleCount), femaleCount: Number(v.femaleCount) },
      {
        onSuccess: (slots) => {
          appToast({ title: `${slots.length} beds created` });
          close();
        },
        onError: onFormError(setError),
      },
    );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm">
        <DialogHeader>
          <DialogTitle>Auto-calculate bunks</DialogTitle>
          <DialogDescription>
            New beds are added after the ones you already have.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brothers" htmlFor="maleCount" error={errors.maleCount?.message}>
              <Input id="maleCount" inputMode="numeric" {...register("maleCount")} />
            </Field>
            <Field label="Sisters" htmlFor="femaleCount" error={errors.femaleCount?.message}>
              <Input id="femaleCount" inputMode="numeric" {...register("femaleCount")} />
            </Field>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={generate.isPending}>
              {generate.isPending && <Loader2 className="animate-spin" />} Generate
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
