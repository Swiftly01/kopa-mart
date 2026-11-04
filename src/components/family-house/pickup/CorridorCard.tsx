import { ExternalLink, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TransitInfo } from "@/types/familyHouse";
import SectionCard from "../common/SectionCard";

// road notes the exco entered in setup step 5
export default function CorridorCard({ corridor }: { corridor: TransitInfo | null }) {
  const rows = [
    ["Distance", corridor?.distanceKm != null ? `${corridor.distanceKm} km` : null],
    ["Usual trip", corridor?.etaMinutes != null ? `${corridor.etaMinutes} min` : null],
    ["Road traffic", corridor?.trafficStatus],
    ["Checkpoint", corridor?.checkpointStatus],
    ["Fuel reserve", corridor?.fuelStatus],
  ].filter(([, v]) => v) as [string, string][];
  const link = corridor?.trackingUrl && /^https?:\/\//.test(corridor.trackingUrl) ? corridor.trackingUrl : null;

  return (
    <SectionCard icon={Navigation} title="Transit corridor" description="Camp gate to lodge">
      {rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">Add corridor notes in Setup, step 5.</p>
      ) : (
        <dl className="space-y-1.5 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium text-right">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {link && (
        <Button asChild variant="outline" size="sm" className="mt-3">
          <a href={link} target="_blank" rel="noreferrer"><ExternalLink /> Live GPS tracking</a>
        </Button>
      )}
    </SectionCard>
  );
}
