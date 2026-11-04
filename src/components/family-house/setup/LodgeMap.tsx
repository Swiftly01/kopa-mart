import { ExternalLink, MapPin } from "lucide-react";

// A pinned map when the lodge has coordinates (OpenStreetMap embed, no API key),
// otherwise a link to the Google Maps address the exco pasted.
export default function LodgeMap({
  latitude,
  longitude,
  mapsUrl,
}: {
  latitude: number | null;
  longitude: number | null;
  mapsUrl: string | null;
}) {
  const link = mapsUrl && /^https?:\/\//.test(mapsUrl) ? mapsUrl : null;

  if (latitude === null || longitude === null) {
    return (
      <div className="flex items-center gap-2 p-3 text-xs border border-dashed rounded-xl text-muted-foreground">
        <MapPin className="size-4 shrink-0" />
        Add latitude and longitude to show a pinned map.
        {link && (
          <a href={link} target="_blank" rel="noreferrer" className="ml-auto text-primary">
            Open link
          </a>
        )}
      </div>
    );
  }

  const d = 0.004;
  const bbox = [longitude - d, latitude - d, longitude + d, latitude + d].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;

  return (
    <div className="space-y-1.5">
      <div className="overflow-hidden border rounded-xl aspect-[16/9] sm:aspect-[21/9]">
        <iframe title="Lodge location" src={src} loading="lazy" className="w-full h-full" />
      </div>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary"
        >
          Open in Maps <ExternalLink className="size-3" />
        </a>
      )}
    </div>
  );
}
