import { AdminShell } from "@/components/AdminShell";
import CampaignForm from "@/components/admin/campaigns/CampaignForm";

// Page shell for the Campaigns tab
export default function AdminCampaigns() {
  return (
    <AdminShell>
      <div className="space-y-6 pb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
          <p className="mt-1 text-sm text-muted-foreground">Send announcements and track who has received them</p>
        </div>
        <CampaignForm />
      </div>
    </AdminShell>
  );
}
