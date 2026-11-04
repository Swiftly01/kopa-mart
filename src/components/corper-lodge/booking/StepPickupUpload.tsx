import type { UseFormReturn } from "react-hook-form";
import { ExtraFields, PickupFields } from "@/components/corper-lodge/common/BookingFields";
import DocumentDropzone from "@/components/corper-lodge/common/DocumentDropzone";
import type { BookingFormValues } from "@/lib/corper-lodge/bookingForm";
import type { LodgeDetail } from "@/types/corperLodge";

// step 3: camp pickup, luggage and emergency contact, and the NYSC documents
export default function StepPickupUpload({
  form,
  lodge,
  files,
  onAddFiles,
  onRemoveFile,
}: {
  form: UseFormReturn<BookingFormValues>;
  lodge: LodgeDetail;
  files: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
}) {
  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <p className="text-xs text-muted-foreground">The family house bus will help you with heavy luggage straight from camp.</p>
        <PickupFields form={form} lodge={lodge} />
      </section>
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Luggage & emergency contact (optional)</h3>
        <ExtraFields form={form} />
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">NYSC credentials / documents upload</h3>
        <p className="text-xs text-muted-foreground">Attach your NYSC posting letter, camp ID or passport photo for security records.</p>
        <DocumentDropzone files={files} onAdd={onAddFiles} onRemove={onRemoveFile} />
      </section>
    </div>
  );
}
