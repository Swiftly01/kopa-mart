import { useState } from "react";
import { ExternalLink, FileText, Loader2, Trash2 } from "lucide-react";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import ConfirmDialog from "@/components/family-house/common/ConfirmDialog";
import DocumentDropzone from "@/components/corper-lodge/common/DocumentDropzone";
import useMyBookingActions from "@/hooks/corper-lodge/mutations/useMyBookingActions";
import appToast from "@/lib/appToast";
import { MAX_DOCUMENTS, formatFileSize } from "@/lib/corper-lodge/documentRules";
import type { Booking, BookingDocument } from "@/types/familyHouseBooking";

// view, add and remove the supporting documents; changes save straight away
export default function DocumentsManager({ booking, editable }: { booking: Booking; editable: boolean }) {
  const { addDocuments, removeDocument } = useMyBookingActions();
  const [toRemove, setToRemove] = useState<BookingDocument | null>(null);
  const count = booking.documents.length;

  const upload = (files: File[]) =>
    addDocuments.mutate(
      { bookingId: booking.id, files },
      { onSuccess: () => appToast({ title: "Documents added" }), onError: onActionError },
    );

  const remove = () => {
    if (!toRemove) return;
    removeDocument.mutate(
      { bookingId: booking.id, documentId: toRemove.id },
      { onSuccess: () => appToast({ title: "Document removed" }), onError: onActionError, onSettled: () => setToRemove(null) },
    );
  };

  return (
    <div className="space-y-3">
      {count === 0 && <p className="text-xs text-muted-foreground">No documents attached yet.</p>}
      <ul className="space-y-1.5">
        {booking.documents.map((doc) => (
          <li key={doc.id} className="flex items-center gap-2 p-2 text-xs border rounded-lg">
            <FileText className="size-4 text-primary shrink-0" />
            <span className="flex-1 truncate">{doc.fileName}</span>
            <span className="text-muted-foreground">{formatFileSize(doc.sizeBytes)}</span>
            <a href={doc.url} target="_blank" rel="noreferrer" aria-label={`Open ${doc.fileName}`}>
              <ExternalLink className="size-4 text-muted-foreground" />
            </a>
            {editable && (
              <button type="button" aria-label={`Remove ${doc.fileName}`} onClick={() => setToRemove(doc)}>
                <Trash2 className="size-4 text-destructive" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {editable && count < MAX_DOCUMENTS && (
        <div className="relative">
          <DocumentDropzone files={[]} existing={count} disabled={addDocuments.isPending} onAdd={upload} />
          {addDocuments.isPending && <Loader2 className="absolute top-3 right-3 size-4 animate-spin text-primary" />}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(toRemove)}
        title="Remove this document?"
        description="The file is deleted and the exco will need to verify your documents again."
        confirmLabel="Remove"
        destructive
        isLoading={removeDocument.isPending}
        onConfirm={remove}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
}
