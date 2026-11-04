import { useRef } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import appToast from "@/lib/appToast";
import { DOCUMENT_ACCEPT, MAX_DOCUMENTS, MAX_DOCUMENT_MB, checkDocuments, formatFileSize } from "@/lib/corper-lodge/documentRules";

// picks files, checks them against the API limits and reports problems as toasts
export default function DocumentDropzone({
  files,
  existing = 0,
  disabled,
  onAdd,
  onRemove,
}: {
  files: File[];
  existing?: number;
  disabled?: boolean;
  onAdd: (files: File[]) => void;
  onRemove?: (index: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  const take = (picked: FileList | File[]) => {
    const { accepted, errors } = checkDocuments(Array.from(picked), existing + files.length);
    if (errors.length) appToast({ title: "Some files were skipped", description: errors.join("\n"), variant: "destructive" });
    if (accepted.length) onAdd(accepted);
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!disabled) take(e.dataTransfer.files);
        }}
        className="flex flex-col items-center gap-1 px-4 py-8 text-center border-2 border-dashed rounded-xl bg-secondary/30"
      >
        <UploadCloud className="size-7 text-primary" />
        <p className="text-xs">
          <span className="font-semibold">Click to select files</span> or drag & drop
        </p>
        <p className="text-[11px] text-muted-foreground">
          PDF, JPG, PNG (max {MAX_DOCUMENT_MB} MB each, up to {MAX_DOCUMENTS} files)
        </p>
        <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => input.current?.click()}>
          Browse files
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={DOCUMENT_ACCEPT}
          onChange={(e) => {
            if (e.target.files) take(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-2 p-2 text-xs border rounded-lg">
              <FileText className="size-4 text-primary shrink-0" />
              <span className="flex-1 truncate">{file.name}</span>
              <span className="text-muted-foreground">{formatFileSize(file.size)}</span>
              {onRemove && (
                <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onRemove(index)}>
                  <X className="size-4 text-muted-foreground" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
