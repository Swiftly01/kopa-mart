import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import usePickupActions from "@/hooks/family-house/mutations/usePickupActions";
import appToast from "@/lib/appToast";
import { compact, orNull } from "@/lib/family-house/payloads";
import { gateSchema, type GateValues } from "@/schemas/lodgeSchemas";
import type { AssemblyGate } from "@/types/familyHouse";
import Field from "../common/Field";
import { onFormError } from "../common/useServerErrors";

const EMPTY: GateValues = { name: "", description: "", marshalName: "", marshalPhone: "" };

// add or edit a camp assembly gate (pass `gate` to edit)
export default function GateDialog({
  open,
  lodgeId,
  gate,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  gate?: AssemblyGate | null;
  onClose: () => void;
}) {
  const { addGate, updateGate } = usePickupActions(lodgeId);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<GateValues>({ resolver: zodResolver(gateSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(
      gate
        ? {
            name: gate.name,
            description: gate.description ?? "",
            marshalName: gate.marshalName ?? "",
            marshalPhone: gate.marshalPhone ?? "",
          }
        : EMPTY,
    );
  }, [open, gate, reset]);

  const done = (message: string) => {
    appToast({ title: message });
    onClose();
  };

  const onSubmit = (v: GateValues) => {
    const handlers = { onError: onFormError(setError) };
    if (gate) {
      // PATCH: an emptied field clears the stored value
      updateGate.mutate(
        {
          gateId: gate.id,
          payload: {
            name: v.name.trim(),
            description: orNull(v.description),
            marshalName: orNull(v.marshalName),
            marshalPhone: orNull(v.marshalPhone),
          },
        },
        { ...handlers, onSuccess: () => done("Gate updated") },
      );
    } else {
      addGate.mutate(compact({ ...v }) as { name: string }, {
        ...handlers,
        onSuccess: () => done("Assembly gate added"),
      });
    }
  };

  const pending = addGate.isPending || updateGate.isPending;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>{gate ? "Edit assembly gate" : "Add assembly gate"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Gate name" htmlFor="gate-name" error={errors.name?.message} required>
            <Input id="gate-name" placeholder="Mammy Market Exit Gate" {...register("name")} />
          </Field>
          <Field label="Where to find it" htmlFor="gate-desc" error={errors.description?.message}>
            <Input id="gate-desc" placeholder="Beside car wash shed" {...register("description")} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Gate marshal" htmlFor="gate-marshal" error={errors.marshalName?.message}>
              <Input id="gate-marshal" {...register("marshalName")} />
            </Field>
            <Field label="Marshal phone" htmlFor="gate-phone" error={errors.marshalPhone?.message}>
              <Input id="gate-phone" type="tel" inputMode="tel" {...register("marshalPhone")} />
            </Field>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />} Save gate
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
