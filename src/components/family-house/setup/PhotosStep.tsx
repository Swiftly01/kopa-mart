import { useRef, useState } from "react";
import { Loader2, Star, Trash2, UploadCloud, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LODGE_LIMITS } from "@/constant/familyHouse";
import usePhotoActions from "@/hooks/family-house/mutations/usePhotoActions";
import appToast from "@/lib/appToast";
import { checkLodgePhotos, formatFileSize, PHOTO_ACCEPT } from "@/lib/family-house/photoRules";
import { cn } from "@/lib/utils/utils";
import type { Lodge, LodgeImage } from "@/types/familyHouse";
import SectionCard from "../common/SectionCard";
import { onActionError } from "../common/useServerErrors";
import StepFooter from "./StepFooter";

// the caption is saved when the field loses focus, and only if it changed
function CaptionInput({ image, onSave }: { image: LodgeImage; onSave: (label: string | null) => void }) {
  const [value, setValue] = useState(image.label ?? "");
  return (
    <Input
      value={value}
      maxLength={60}
      placeholder="Add label"
      aria-label="Photo label"
      className="h-8 text-xs"
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        const next = value.trim() || null;
        if (next !== image.label) onSave(next);
      }}
    />
  );
}

// Step 3: 5 to 8 real photos, one of them the cover
export default function PhotosStep({
  lodge,
  onBack,
  onNext,
}: {
  lodge: Lodge;
  onBack: () => void;
  onNext: () => void;
}) {
  const { upload, update, remove } = usePhotoActions(lodge.id);
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const images = lodge.images;
  const busy = upload.isPending || update.isPending || remove.isPending;

  const addFiles = (files: File[]) => {
    const { accepted, problems } = checkLodgePhotos(images.length, files);
    if (problems.length) {
      appToast({ title: "Some photos were skipped", description: problems.join(" · "), variant: "destructive" });
    }
    if (!accepted.length) return;
    upload.mutate(accepted, {
      onSuccess: () => appToast({ title: `${accepted.length} photo(s) uploaded` }),
      onError: onActionError,
    });
  };

  return (
    <SectionCard
      icon={ImageIcon}
      title="Step 3: Verified lodge photos"
      description="Real photos build credibility with graduating corpers."
      action={
        <span className="text-xs font-medium text-muted-foreground">
          {images.length} / {LODGE_LIMITS.maxPhotos} uploaded
          {images.length < LODGE_LIMITS.minPhotos && ` (min ${LODGE_LIMITS.minPhotos})`}
        </span>
      }
    >
      <input
        ref={input}
        type="file"
        multiple
        accept={PHOTO_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) addFiles(files);
        }}
      />

      {images.length < LODGE_LIMITS.maxPhotos && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(Array.from(e.dataTransfer.files)); }}
          className={cn(
            "flex flex-col items-center gap-2 p-6 mb-4 text-center border-2 border-dashed rounded-2xl",
            dragging ? "border-primary bg-primary/5" : "bg-secondary/40",
          )}
        >
          <UploadCloud className="size-8 text-primary" />
          <p className="text-sm font-medium">Drag and drop lodge photos here</p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, HEIC or WEBP up to {LODGE_LIMITS.maxPhotoMb} MB each. Bedrooms, toilets, compound and kitchen work best.
          </p>
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
            {upload.isPending ? <Loader2 className="animate-spin" /> : <UploadCloud />} Browse files
          </Button>
        </div>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image) => (
          <li key={image.id} className="overflow-hidden border rounded-xl bg-card">
            <div className="relative aspect-[4/3] bg-secondary">
              <img src={image.thumbnailUrl ?? image.url} alt={image.label ?? "Lodge photo"} loading="lazy" className="object-cover w-full h-full" />
              {image.isCover && (
                <span className="absolute px-1.5 py-0.5 text-[10px] rounded left-1.5 top-1.5 bg-primary text-primary-foreground">
                  Cover photo
                </span>
              )}
              <button
                type="button"
                disabled={busy}
                aria-label="Remove photo"
                onClick={() => remove.mutate(image.id, { onError: onActionError })}
                className="absolute flex items-center justify-center rounded-full right-1.5 top-1.5 size-8 bg-background/90 text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="p-2 space-y-1.5">
              <CaptionInput
                image={image}
                onSave={(label) => update.mutate({ imageId: image.id, payload: { label } }, { onError: onActionError })}
              />
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                {image.isCover ? (
                  <span>Cover</span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    className="flex items-center gap-1 text-primary"
                    onClick={() => update.mutate({ imageId: image.id, payload: { isCover: true } }, { onError: onActionError })}
                  >
                    <Star className="size-3" /> Set as cover
                  </button>
                )}
                <span>{formatFileSize(image.sizeBytes)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <StepFooter step={3} onBack={onBack} onContinue={onNext} continueLabel="Continue to step 4" />
    </SectionCard>
  );
}
