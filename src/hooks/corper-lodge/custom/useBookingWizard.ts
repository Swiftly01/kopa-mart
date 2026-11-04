import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EMPTY_BOOKING_VALUES,
  STEP_FIELDS,
  isBedRequired,
  type BookingFormValues,
} from "@/lib/corper-lodge/bookingForm";
import { bookingFormSchema } from "@/schemas/corperBookingSchemas";
import type { LodgeDetail, PasscodeTicket } from "@/types/corperLodge";

export const WIZARD_STEPS = [
  { title: "Lodge Info", subtitle: "Overview & Rules" },
  { title: "Corper Details", subtitle: "Bed Slot Selection" },
  { title: "Pickup & Upload", subtitle: "Luggage Logistics" },
  { title: "Confirmation", subtitle: "Passcode & Submit" },
];

const LAST_STEP = WIZARD_STEPS.length;

// all state of the 4-step booking: the form, the files, the passcode and the current step
export default function useBookingWizard(lodge: LodgeDetail) {
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: EMPTY_BOOKING_VALUES,
  });
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [passcode, setPasscode] = useState<PasscodeTicket | null>(null);

  // a bed belongs to one wing, so changing gender clears the pick
  useEffect(() => {
    const subscription = form.watch((_, { name }) => {
      if (name === "gender") form.setValue("bedSlotId", "");
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // moves forward only when the current step's fields are valid
  const next = async () => {
    if (step === 1) return setStep(2);
    const fields = STEP_FIELDS[step as 2 | 3];
    if (fields && !(await form.trigger(fields))) return;
    if (step === 2 && isBedRequired(lodge) && !form.getValues("bedSlotId")) {
      return form.setError("bedSlotId", { message: "Pick a bed to continue" });
    }
    setStep((current) => Math.min(current + 1, LAST_STEP));
  };

  const back = () => setStep((current) => Math.max(current - 1, 1));

  return {
    form,
    step,
    files,
    passcode,
    next,
    back,
    setPasscode,
    addFiles: (added: File[]) => setFiles((current) => [...current, ...added]),
    removeFile: (index: number) => setFiles((current) => current.filter((_, i) => i !== index)),
  };
}
