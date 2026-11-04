import { Check, Circle, Loader2, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SETUP_STEPS } from "@/constant/familyHouse";
import usePublishLodge from "@/hooks/family-house/custom/usePublishLodge";
import { cn } from "@/lib/utils/utils";
import type { Lodge } from "@/types/familyHouse";

// the end of the wizard: what is done, what is missing, and the publish button
export default function PublishPanel({
  lodge,
  onGoToStep,
}: {
  lodge: Lodge;
  onGoToStep: (step: number) => void;
}) {
  const { publishNow, isPublishing } = usePublishLodge(lodge.id, onGoToStep);
  const { setup } = lodge;
  const published = lodge.status === "published";

  return (
    <div
      className={cn(
        "p-4 space-y-3 border rounded-2xl",
        setup.readyToPublish ? "bg-success/5 border-success/30" : "bg-secondary/40",
      )}
    >
      <div>
        <p className="text-sm font-semibold">
          {setup.readyToPublish
            ? published
              ? "Lodge is live"
              : "All setup sections configured"
            : `${setup.completed} of ${setup.totalSteps} sections done`}
        </p>
        <p className="text-xs text-muted-foreground">
          {setup.readyToPublish
            ? "Lodge details, beds, photos, amenities and pickup are validated."
            : "Finish the open sections to publish."}
        </p>
      </div>

      <ul className="grid gap-1.5 sm:grid-cols-2">
        {SETUP_STEPS.map((s) => {
          const done = setup.steps[s.key];
          return (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => onGoToStep(s.step)}
                className="flex items-center gap-2 text-xs text-left"
              >
                {done ? <Check className="size-4 text-success" /> : <Circle className="size-4 text-muted-foreground" />}
                <span className={done ? "" : "text-muted-foreground"}>{s.title}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2 sm:flex-row">
        {!published && (
          <Button className="bg-gradient-primary" disabled={!setup.readyToPublish || isPublishing} onClick={publishNow}>
            {isPublishing ? <Loader2 className="animate-spin" /> : <UploadCloud />}
            Publish lodge to incoming corpers
          </Button>
        )}
        {published && (
          <Button asChild variant="outline">
            <Link to={`/family-house/lodges/${lodge.id}/bookings`}>Go to bookings</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
