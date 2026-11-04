import { Link } from "react-router-dom";
import { BedDouble, Bus, ImageOff, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/utils/formatNaira";
import type { LodgeCard } from "@/types/corperLodge";

// one lodge in the browse list; the action changes when the corper already holds a booking
export default function LodgeCardItem({ lodge, bookingId }: { lodge: LodgeCard; bookingId?: string }) {
  const cover = lodge.coverImage?.thumbnailUrl ?? lodge.coverImage?.url;
  const spaces = lodge.bedSlotsEnabled ? lodge.beds.available : lodge.capacity;

  return (
    <article className="overflow-hidden card-listing !transform-none">
      <div className="h-36 bg-secondary">
        {cover ? (
          <img src={cover} alt={lodge.name} loading="lazy" className="object-cover w-full h-full" />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <ImageOff className="size-6" />
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold leading-tight">{lodge.name}</h2>
          {lodge.fellowship && <p className="text-[11px] text-muted-foreground">{lodge.fellowship}</p>}
          <p className="flex items-start gap-1 mt-1 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span className="line-clamp-2">{lodge.address}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/15 text-success">
            <BedDouble className="size-3" /> {spaces === null ? "Open" : `${spaces} spaces left`}
          </span>
          {lodge.hasPickup && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary">
              <Bus className="size-3" /> Camp pickup
            </span>
          )}
          {lodge.pricePerBed !== null && (
            <span className="px-2 py-0.5 rounded-full bg-secondary">{formatNaira(lodge.pricePerBed)} / bed</span>
          )}
        </div>
        {bookingId ? (
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link to={`/my-lodge/${bookingId}`}>View my booking</Link>
          </Button>
        ) : (
          <Button asChild size="sm" className="w-full">
            <Link to={`/lodges/${lodge.id}/book`}>Book a bed</Link>
          </Button>
        )}
      </div>
    </article>
  );
}
