import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BedDouble,
  Bus,
  Loader2,
  Settings2,
  Users,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import usePublishLodge from "@/hooks/family-house/custom/usePublishLodge";
import useLodgeActions from "@/hooks/family-house/mutations/useLodgeActions";
import useGetLodge from "@/hooks/family-house/queries/useGetLodge";
import useGetLodgeMeta from "@/hooks/family-house/queries/useGetLodgeMeta";
import { SETUP_STEPS } from "@/constant/familyHouse";
import { AVAILABILITY, LODGE_STATUS } from "@/lib/family-house/statusStyles";
import { cn } from "@/lib/utils/utils";
import ConfirmDialog from "./common/ConfirmDialog";
import QueryState from "./common/QueryState";
import StatusBadge from "./common/StatusBadge";
import { onActionError } from "./common/useServerErrors";
import { useState } from "react";

const TABS = [
  { path: "setup", label: "Setup & Publish", icon: Settings2 },
  { path: "bookings", label: "Bookings & Corpers", icon: Users },
  { path: "inventory", label: "Bed Inventory", icon: BedDouble },
  { path: "pickup", label: "Pickup Logistics", icon: Bus },
];

// wraps the four lodge screens: loads the lodge once, shows its status and the
// publish controls, and passes the lodge to the page through <Outlet context>
export default function LodgeLayout() {
  const { lodgeId = "" } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const base = `/family-house/lodges/${lodgeId}`;
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);

  const { data: lodge, isLoading, isError, refetch } = useGetLodge(lodgeId);
  const { data: meta } = useGetLodgeMeta();
  const { setAvailability } = useLodgeActions();
  const { publishNow, unpublishNow, isPublishing, isUnpublishing } = usePublishLodge(
    lodgeId,
    (step) => navigate(`${base}/setup?step=${step}`),
  );

  if (isLoading || isError || !lodge) {
    return (
      <QueryState isLoading={isLoading} isError={isError || !lodge} onRetry={refetch}>
        {null}
      </QueryState>
    );
  }

  const published = lodge.status === "published";
  const { setup, beds } = lodge;
  const firstOpenStep = SETUP_STEPS.find((s) => !setup.steps[s.key]);

  const onPublishClick = () => {
    if (!setup.readyToPublish && firstOpenStep) {
      navigate(`${base}/setup?step=${firstOpenStep.step}`);
      return;
    }
    publishNow();
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Link
          to="/family-house"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> All lodges
        </Link>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge style={LODGE_STATUS[lodge.status]} />
              {published && <StatusBadge style={AVAILABILITY[lodge.availability]} />}
              {lodge.bedSlotsEnabled && (
                <span className="text-[11px] text-muted-foreground">
                  {beds.available}/{beds.total} slots available
                </span>
              )}
            </div>
            <h1 className="text-lg font-bold leading-tight sm:text-xl">{lodge.name}</h1>
            <p className="text-xs text-muted-foreground">{lodge.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {published && (
              <label className="flex items-center gap-2 text-xs">
                <Switch
                  checked={lodge.availability === "open"}
                  disabled={setAvailability.isPending}
                  onCheckedChange={(open) =>
                    setAvailability.mutate(
                      { lodgeId, availability: open ? "open" : "closed" },
                      { onError: onActionError },
                    )
                  }
                />
                Accepting bookings
              </label>
            )}
            {published ? (
              <Button variant="outline" onClick={() => setConfirmUnpublish(true)}>
                Unpublish
              </Button>
            ) : (
              <Button
                className="bg-gradient-primary"
                disabled={isPublishing}
                onClick={onPublishClick}
              >
                {isPublishing ? <Loader2 className="animate-spin" /> : <UploadCloud />}
                {setup.readyToPublish
                  ? "Publish lodge"
                  : `Finish setup (${setup.completed}/${setup.totalSteps})`}
              </Button>
            )}
          </div>
        </div>
      </div>

      <nav
        aria-label="Lodge sections"
        className="flex gap-1 p-1 overflow-x-auto bg-secondary rounded-2xl no-scrollbar"
      >
        {TABS.map((tab) => {
          const to = `${base}/${tab.path}`;
          const active = pathname === to;
          return (
            <Link
              key={tab.path}
              to={to}
              className={cn(
                "shrink-0 px-3 h-10 rounded-xl flex items-center gap-1.5 text-sm font-medium",
                active ? "bg-background shadow-soft" : "text-muted-foreground",
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <Outlet context={{ lodge, meta }} />

      <ConfirmDialog
        open={confirmUnpublish}
        title="Unpublish this lodge?"
        description="Corpers will no longer see it or book beds. Existing bookings are kept."
        confirmLabel="Unpublish"
        isLoading={isUnpublishing}
        onClose={() => setConfirmUnpublish(false)}
        onConfirm={() => {
          unpublishNow();
          setConfirmUnpublish(false);
        }}
      />
    </div>
  );
}
