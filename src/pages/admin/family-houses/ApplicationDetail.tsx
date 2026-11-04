import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { format } from "date-fns";
import { AdminShell } from "@/components/AdminShell";
import ApplicantCard from "@/components/admin/family-house-applications/ApplicantCard";
import ApplicationReviewActions from "@/components/admin/family-house-applications/ApplicationReviewActions";
import FamilyHouseAdminNav from "@/components/admin/family-houses/FamilyHouseAdminNav";
import ApplicationDetails from "@/components/admin/family-house-applications/ApplicationDetails";
import QueryState from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import useGetApplication from "@/hooks/admin/family-house-applications/queries/useGetApplication";
import { APPLICATION_STATUS } from "@/lib/family-house/statusStyles";

// super admin: read one application and approve or reject it
export default function ApplicationDetail() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { data: application, isLoading, isError, refetch } = useGetApplication(applicationId);

  return (
    <AdminShell>
      <div className="space-y-4">
        <FamilyHouseAdminNav />
        <Link
          to="/admin/family-house-applications"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground w-fit"
        >
          <ArrowLeft className="size-4" /> All applications
        </Link>

        <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
          {application && (
            <>
              <header className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between card-listing !transform-none">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary shrink-0">
                    <ClipboardList className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h1 className="text-lg font-bold truncate">{application.houseName}</h1>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <StatusBadge style={APPLICATION_STATUS[application.status]} />
                      <span className="text-xs text-muted-foreground">
                        Submitted {format(new Date(application.createdAt), "d MMM yyyy, h:mm a")}
                      </span>
                    </div>
                  </div>
                </div>
                <ApplicationReviewActions application={application} />
              </header>

              {application.status === "rejected" && (
                <p className="p-3 text-sm border rounded-lg border-destructive/30 bg-destructive/10">
                  <span className="font-medium">Rejected</span>
                  {application.reviewedAt &&
                    ` on ${format(new Date(application.reviewedAt), "d MMM yyyy")}`}
                  : {application.rejectionReason ?? "No reason recorded."}
                </p>
              )}
              {application.status === "approved" && application.familyHouse && (
                <p className="p-3 text-sm border rounded-lg border-success/30 bg-success/10">
                  Approved
                  {application.reviewedAt &&
                    ` on ${format(new Date(application.reviewedAt), "d MMM yyyy")}`}
                  . Created{" "}
                  <Link
                    to={`/admin/family-houses/${application.familyHouse.id}`}
                    className="font-medium underline"
                  >
                    {application.familyHouse.name}
                  </Link>
                  .
                </p>
              )}

              <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
                <SectionCard title="Application" description="What the applicant submitted.">
                  <ApplicationDetails application={application} />
                </SectionCard>
                <ApplicantCard applicant={application.applicant} />
              </div>
            </>
          )}
        </QueryState>
      </div>
    </AdminShell>
  );
}
