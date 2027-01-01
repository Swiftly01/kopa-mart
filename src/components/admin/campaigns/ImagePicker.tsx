import { ImagePlus, Loader2, X } from "lucide-react";

type Props = { imageUrl: string; uploading: boolean; onPick: (file: File) => void; onRemove: () => void };

export default function ImagePicker({ imageUrl, uploading, onPick, onRemove }: Props) {
  // Used by both click and drop
  const pick = (file?: File) => {
    if (file && !uploading) onPick(file);
  };

  return (
    <div className="flex items-center gap-2">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
        className="flex flex-1 cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed p-4 transition-colors hover:border-primary hover:bg-primary/5 focus-within:border-primary"
      >
        {uploading ? <Loader2 className="size-8 animate-spin text-primary" /> : imageUrl ? <img src={imageUrl} alt="" className="size-14 rounded-md object-cover" /> : <ImagePlus className="size-8 text-primary" />}
        <span className="text-sm">
          <span className="block font-medium">{uploading ? "Uploading picture..." : imageUrl ? "Change picture" : "Add a picture"}</span>
          <span className="text-muted-foreground">Drag and drop or click. JPG, PNG or WebP, up to 5 MB</span>
        </span>
        {/* Clearing the value lets the same file be picked again */}
        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {imageUrl && !uploading && (
        <button type="button" aria-label="Remove picture" onClick={onRemove} className="rounded-lg border p-2 hover:bg-secondary">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
