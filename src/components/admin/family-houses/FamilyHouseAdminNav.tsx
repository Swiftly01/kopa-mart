import { Link, useLocation } from "react-router-dom";
import { Building2, ClipboardList } from "lucide-react";
import useGetApplicationStats from "@/hooks/admin/family-house-applications/queries/useGetApplicationStats";
import { cn } from "@/lib/utils/utils";

// switch between the two super-admin family house screens; the pending count
// on "Applications" tells the admin whether the queue needs attention
export default function FamilyHouseAdminNav() {
  const { pathname } = useLocation();
  const { data: stats } = useGetApplicationStats();

  const items = [
    { to: "/admin/family-houses", label: "Houses", icon: Building2, badge: 0 },
    {
      to: "/admin/family-house-applications",
      label: "Applications",
      icon: ClipboardList,
      badge: stats?.pending ?? 0,
    },
  ];

  return (
    <nav className="inline-flex gap-1 p-1 rounded-xl bg-secondary" aria-label="Family house sections">
      {items.map(({ to, label, icon: Icon, badge }) => {
        const active = pathname === to || pathname.startsWith(`${to}/`);
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium",
              active ? "bg-background shadow-soft" : "text-muted-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
            {badge > 0 && (
              <span className="px-1.5 text-[10px] font-semibold rounded-full bg-warning/20 text-warning">
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
