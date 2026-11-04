import { Link } from "react-router-dom";
import { Building2, CheckCircle2, ClipboardList, PowerOff, UserX } from "lucide-react";
import StatCard from "@/components/family-house/common/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminFamilyHouseStats } from "@/types/familyHouseAdmin";

// the dashboard row; the two tiles that ask for action link to what needs doing
export default function HouseStats({ stats }: { stats?: AdminFamilyHouseStats }) {
  if (!stats) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Skeleton key={n} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <StatCard icon={Building2} label="Total houses" value={stats.total} />
      <StatCard icon={CheckCircle2} label="Active" value={stats.active} tone="success" />
      <StatCard icon={PowerOff} label="Inactive" value={stats.inactive} tone="muted" />
      <Link to="/admin/family-houses?admin=false" className="block" aria-label="Houses without an admin">
        <StatCard icon={UserX} label="Without admin" value={stats.withoutAdmin} tone="warning" />
      </Link>
      <Link to="/admin/family-house-applications" className="block" aria-label="Pending applications">
        <StatCard icon={ClipboardList} label="Pending applications" value={stats.pendingApplications} tone="warning" />
      </Link>
    </div>
  );
}
