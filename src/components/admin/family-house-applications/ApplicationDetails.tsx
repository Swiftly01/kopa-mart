import { Building2, FileText, MapPin, Phone, Users } from "lucide-react";
import DetailRow from "@/components/ui/detailRow";
import type { FamilyHouseApplication } from "@/types/familyHouseApplication";

// the house details an applicant submitted; shown to the applicant and to the
// super admin reviewing it
export default function ApplicationDetails({
  application,
}: {
  application: Pick<
    FamilyHouseApplication,
    | "houseName"
    | "fellowship"
    | "address"
    | "stateName"
    | "lgaName"
    | "contactPhone"
    | "description"
  >;
}) {
  return (
    <div>
      <DetailRow icon={Building2} label="House name">
        {application.houseName}
      </DetailRow>
      {application.fellowship && (
        <DetailRow icon={Users} label="Fellowship">
          {application.fellowship}
        </DetailRow>
      )}
      <DetailRow icon={MapPin} label="Address">
        <p>{application.address}</p>
        <p className="text-xs text-muted-foreground">
          {application.lgaName}, {application.stateName}
        </p>
      </DetailRow>
      <DetailRow icon={Phone} label="Contact phone">
        <a href={`tel:${application.contactPhone}`} className="hover:underline">
          {application.contactPhone}
        </a>
      </DetailRow>
      {application.description && (
        <DetailRow icon={FileText} label="Description">
          <p className="whitespace-pre-line">{application.description}</p>
        </DetailRow>
      )}
    </div>
  );
}
