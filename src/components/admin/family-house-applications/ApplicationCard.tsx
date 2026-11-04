import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ClipboardList, MapPin, User } from "lucide-react";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import { adminFullName } from "@/lib/family-house/housePayloads";
import { APPLICATION_STATUS } from "@/lib/family-house/statusStyles";
import type { FamilyHouseApplication } from "@/types/familyHouseApplication";

// one row of the review queue; opens the application
export default function ApplicationCard({
  application,
}: {
  application: FamilyHouseApplication;
}) {
  return (
    <Link
      to={`/admin/family-house-applications/${application.id}`}
      className="flex gap-3 p-3 card-listing"
    >
      <span className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary shrink-0">
        <ClipboardList className="size-5" />
      </span>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium truncate">{application.houseName}</p>
          <StatusBadge style={APPLICATION_STATUS[application.status]} />
        </div>
        <p className="flex items-center gap-1 text-xs truncate text-muted-foreground">
          <User className="size-3 shrink-0" />
          {adminFullName(application.applicant)} · {application.applicant.email}
        </p>
        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <MapPin className="size-3 shrink-0" />
          {application.lgaName}, {application.stateName}
          <span aria-hidden>·</span>
          {formatDistanceToNow(new Date(application.createdAt), { addSuffix: true })}
        </p>
      </div>
    </Link>
  );
}
