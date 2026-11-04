import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import Field from "@/components/family-house/common/Field";
import type { LodgeDetail } from "@/types/corperLodge";

// step 1: read-only overview of the lodge and its rules
export default function StepLodgeInfo({ lodge }: { lodge: LodgeDetail }) {
  const rules = lodge.houseRules.filter((rule) => rule.enabled);
  const photos = lodge.images.slice(0, 4);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Family house title">
          <Input value={lodge.name} readOnly disabled />
        </Field>
        <Field label="Affiliation / fellowship">
          <Input value={lodge.fellowship ?? "Not stated"} readOnly disabled />
        </Field>
      </div>

      <div className="flex gap-3 p-3 text-xs rounded-xl bg-secondary/60">
        <MapPin className="mt-0.5 size-4 text-primary shrink-0" />
        <p>
          <span className="block font-semibold">Lodge physical address</span>
          {lodge.address}
          {lodge.landmark ? `, ${lodge.landmark}` : ""}
        </p>
      </div>

      {lodge.amenities.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">Amenities included</h3>
          <ul className="flex flex-wrap gap-1.5">
            {lodge.amenities.map((amenity) => (
              <li key={amenity.code} className="px-2.5 py-1 text-[11px] rounded-md bg-primary/10 text-primary">
                {amenity.label}
              </li>
            ))}
          </ul>
        </section>
      )}

      {rules.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">House rules & regulations</h3>
          <ul className="p-3 space-y-1.5 text-xs border rounded-xl bg-secondary/30">
            {rules.map((rule) => (
              <li key={rule.title}>
                <span className="font-semibold">{rule.title}:</span>{" "}
                <span className="text-muted-foreground">{rule.value || rule.description}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {photos.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">Lodge photos</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {photos.map((photo) => (
              <img key={photo.id} src={photo.thumbnailUrl ?? photo.url} alt={photo.label ?? lodge.name} loading="lazy" className="object-cover w-full h-24 rounded-lg" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
