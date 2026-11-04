import { Bus, CheckCircle2, DoorOpen, Route, Users } from "lucide-react";
import type { TransitDashboard } from "@/types/familyHousePickup";
import StatCard from "../common/StatCard";

// the five tiles on top of the pickup dashboard
export default function TransitStats({ stats }: { stats: TransitDashboard["stats"] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <StatCard icon={Users} label="Required transit" value={<>{stats.corpersOptedForTransit}<span className="text-sm font-normal text-muted-foreground"> / {stats.totalActiveCorpers}</span></>} hint="Corpers opted for lodge transit" />
      <StatCard icon={DoorOpen} tone="warning" label="At camp gates" value={stats.atGate} hint={`Avg wait ${stats.avgWaitMinutes} mins`} />
      <StatCard icon={Route} label="In transit" value={stats.inTransit} hint="On the road to the lodge" />
      <StatCard icon={CheckCircle2} tone="success" label="Arrived at lodge" value={stats.arrivedAtLodge} />
      <StatCard icon={Bus} tone="muted" label="Vehicles" value={stats.vehicles} hint="Active shuttles" />
    </div>
  );
}
