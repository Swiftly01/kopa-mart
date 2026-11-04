import { Link, Outlet } from "react-router-dom";
import { Building2, Loader2 } from "lucide-react";
import SignInPrompt from "@/components/SignInPrompt";
import useGetMyHouse from "@/hooks/family-house/queries/useGetMyHouse";
import useUser from "@/hooks/users/queries/useUser";
import { isFamilyHouseAdmin } from "@/lib/utils/authRoles";

// gate for every /family-house page: signed in, and the admin of a family house.
// Used as a layout route, so the pages render through <Outlet />.
export default function FamilyHouseShell() {
  const { data: user, isLoading } = useUser();
  const allowed = isFamilyHouseAdmin(user ?? null);
  const { data: house, isError } = useGetMyHouse(allowed);

  if (isLoading) {
    return <Loader2 className="mx-auto mt-16 size-10 animate-spin text-primary" />;
  }
  if (!user) return <SignInPrompt />;
  if (!allowed) {
    return (
      <div className="max-w-md px-6 pt-16 mx-auto space-y-2 text-center">
        <h1 className="text-lg font-bold">House admins only</h1>
        <p className="text-sm text-muted-foreground">
          This area is for the exco running a family house. Ask the super admin to
          assign you to your house.
        </p>
      </div>
    );
  }
  // 403 means the house is switched off or has no admin
  if (isError) {
    return (
      <div className="max-w-md px-6 pt-16 mx-auto space-y-2 text-center">
        <h1 className="text-lg font-bold">House unavailable</h1>
        <p className="text-sm text-muted-foreground">
          Your family house is inactive. Contact the super admin.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-6 mx-auto max-w-7xl">
      <Link
        to="/family-house"
        className="flex items-center gap-3 mb-4 w-fit"
        aria-label="All lodges"
      >
        <span className="flex items-center justify-center size-10 rounded-xl bg-gradient-primary text-primary-foreground">
          <Building2 className="size-5" />
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-bold">Corpers Lodge</span>
          <span className="block text-[11px] text-muted-foreground">
            {house?.name ?? "Exco administration portal"}
            {house?.fellowship ? ` · ${house.fellowship}` : ""}
          </span>
        </span>
      </Link>
      <Outlet />
    </div>
  );
}
