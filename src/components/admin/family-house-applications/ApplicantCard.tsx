import { Mail, UserRound } from "lucide-react";
import ContactButtons from "@/components/family-house/common/ContactButtons";
import SectionCard from "@/components/family-house/common/SectionCard";
import { adminFullName } from "@/lib/family-house/housePayloads";
import type { FamilyHouseApplication } from "@/types/familyHouseApplication";

// who applied, with quick ways to reach them before deciding
export default function ApplicantCard({
  applicant,
}: {
  applicant: FamilyHouseApplication["applicant"];
}) {
  return (
    <SectionCard icon={UserRound} title="Applicant" description="Becomes the house admin if approved.">
      <div className="space-y-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{adminFullName(applicant)}</p>
          <a
            href={`mailto:${applicant.email}`}
            className="flex items-center gap-1 text-xs truncate text-muted-foreground hover:text-foreground"
          >
            <Mail className="size-3 shrink-0" /> {applicant.email}
          </a>
          {applicant.phoneNumber && (
            <p className="text-xs text-muted-foreground">{applicant.phoneNumber}</p>
          )}
        </div>
        <ContactButtons phone={applicant.phoneNumber} />
      </div>
    </SectionCard>
  );
}
