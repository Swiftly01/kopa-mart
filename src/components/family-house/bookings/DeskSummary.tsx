import { CheckCircle2, ClipboardList, DoorOpen, UserX } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { DeskSummary as Summary } from "@/types/familyHouseBooking";
import StatCard from "../common/StatCard";

// the four tiles + gender split on top of the verification desk
export default function DeskSummary({ summary }: { summary: Summary }) {
  const { demographics } = summary;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total registrations"
          value={summary.totalRegistrations}
          hint={`+${summary.newInLast24h} in the last 24h`}
        />
        <StatCard
          icon={CheckCircle2}
          tone="success"
          label="Confirmed & admitted"
          value={summary.confirmedAndAdmitted}
          hint={`${summary.admissionRatePercent}% admission rate`}
        />
        <StatCard
          icon={DoorOpen}
          tone="warning"
          label="Gate pending"
          value={summary.gatePending}
          hint={`${summary.documentsAwaitingVerification} documents to verify`}
        />
        <StatCard
          icon={UserX}
          tone="muted"
          label="Cancelled / rejected"
          value={summary.cancelledOrRejected}
          hint={`${summary.withoutBed} without a bed`}
        />
      </div>
      <div className="p-3 space-y-1.5 card-listing !transform-none">
        <div className="flex justify-between text-xs">
          <span>Brothers {demographics.male} ({demographics.malePercent}%)</span>
          <span>Sisters {demographics.female} ({demographics.femalePercent}%)</span>
        </div>
        <Progress value={demographics.malePercent} className="h-2" />
        <p className="text-[11px] text-muted-foreground">
          Beds filled {summary.capacity.filled}/{summary.capacity.total} ({summary.capacity.fillRatePercent}%)
        </p>
      </div>
    </div>
  );
}
