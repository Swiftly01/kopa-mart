import SignInPrompt from "@/components/SignInPrompt";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import useUser from "@/hooks/users/queries/useUser";
import useUpdateAvatar from "@/hooks/users/mutations/useUpdateAvatar";
import appToast from "@/lib/appToast";
import { isAdmin, isFamilyHouseAdmin, isSuperAdmin } from "@/lib/utils/authRoles";
import { useStore } from "@/store/useStore";
import {
  Bell,
  Camera,
  Download,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageCircle,
  Moon,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Smartphone,
  Sun,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EditProfileModal from "@/components/ui/editProfileModal";
import { SellerVerificationStatusEnum } from "@/types/sellerOnboarding";
import { PromotionBanner } from "@/components/promotionBanner";
import useNotificationPreferences from "@/hooks/notifications/queries/useNotificationPreferences";
import NotificationPreferencesModal from "@/components/ui/NotificationPreferencesModal";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    buyer: "bg-secondary text-secondary-foreground",
    pending: "bg-warning/15 text-warning",
    verified: "bg-success/15 text-success",
    rejected: "bg-destructive/15 text-destructive",
  };
  return (
    <span
      className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${map[status]}`}
    >
      {status}
    </span>
  );
};

const Profile = () => {
  const { data: user, isLoading } = useUser();
  const { logOut } = useAuth();
  const { mutate: uploadAvatar, isPending: isUploading } = useUpdateAvatar();
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);

  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { data: notificationPreferences } = useNotificationPreferences();

  const anyChannelEnabled =
    !notificationPreferences ||
    notificationPreferences.some((p) => p.enabled) ||
    notificationPreferences.length === 0;

  function handleLogout() {
    logOut();
    appToast({
      title: "Log Out",
      description: "You have logged out successfully",
    });
    navigate("/", { replace: true });
  }

  if (typeof window !== "undefined" && !deferredPrompt) {
    window.addEventListener(
      "beforeinstallprompt",
      (e: any) => {
        e.preventDefault();
        setDeferredPrompt(e);
      },
      { once: true },
    );
  }

  if (isLoading) {
    return <Loader2 className="mx-auto size-12 animate-spin text-primary" />;
  }

  if (!user) return <SignInPrompt />;

  // ─── Avatar change ──────────────────────────────────────────────────────────
  const onAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so the same file can be re-selected after an error
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      return toast({
        title: "File too large",
        description: "Maximum 5 MB.",
        variant: "destructive",
      });
    }
    uploadAvatar(file);
  };

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") toast({ title: "App installed!" });
      setDeferredPrompt(null);
    } else {
      toast({
        title: "Add to Home Screen",
        description: "Use your browser menu to install this app.",
      });
    }
  };

  const roleLabel = isSuperAdmin(user)
    ? "Super Admin"
    : isAdmin(user)
      ? "Admin"
      : null;

  const avatarSrc = user.profilePictureUrl ?? null;

  return (
    <div className="max-w-2xl px-4 pt-4 pb-20 mx-auto space-y-5">
      {/* ── Profile card ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4 p-5 card-listing">
        {/* Avatar with upload overlay */}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={isUploading}
          className="relative flex items-center justify-center overflow-hidden text-xl font-bold rounded-full size-16 bg-gradient-primary text-primary-foreground group shrink-0"
          title="Change photo"
        >
          {isUploading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className="object-cover w-full h-full"
            />
          ) : (
            user.firstName?.charAt(0).toUpperCase()
          )}
          {!isUploading && (
            <span className="absolute inset-0 flex items-center justify-center transition-opacity opacity-0 bg-foreground/40 group-hover:opacity-100">
              <Camera className="size-5 text-background" />
            </span>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={onAvatarChange}
        />

        {/* User info + edit button */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-bold truncate">
              {user.firstName} {user.lastName}
            </p>
            {/* ── Edit icon ── */}
            <button
              onClick={() => setEditOpen(true)}
              className="p-1 transition-colors rounded-full shrink-0 hover:bg-muted"
              title="Edit profile"
            >
              <Pencil className="size-3.5 text-muted-foreground" />
            </button>
          </div>
          <p className="text-xs truncate text-muted-foreground">{user.email}</p>
          <p className="text-xs text-muted-foreground">{user.phoneNumber}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            <StatusBadge status={user.status} />
            {roleLabel && (
              <span
                className={`text-xs px-2 py-1 rounded-full font-medium ${isSuperAdmin(user) ? "bg-primary/15 text-primary" : "bg-accent/20 text-accent-foreground"}`}
              >
                {roleLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        user={user}
      />

      <PromotionBanner
        isAuthenticated={!!user}
        userCreatedAt={user?.createdAt}
      />

      <button
        onClick={() => setNotificationsOpen(true)}
        className="flex items-center w-full gap-3 p-4 text-left card-listing"
      >
        <div className="flex items-center justify-center size-10 rounded-xl bg-primary/15 text-primary">
          <Bell className="size-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">Notification Settings</p>
          <p className="text-xs text-muted-foreground">
            Email, SMS, and push preferences
          </p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium ${
            anyChannelEnabled
              ? "bg-success/15 text-success"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {anyChannelEnabled ? "On" : "Off"}
        </span>
      </button>

      <NotificationPreferencesModal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />

      {/* ── Dark mode toggle ─────────────────────────────────────────────── */}
      <div className="flex items-center w-full gap-3 p-4 card-listing">
        <div className="flex items-center justify-center size-10 rounded-xl bg-primary/15 text-primary">
          {theme === "dark" ? (
            <Moon className="size-5" />
          ) : (
            <Sun className="size-5" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">Dark Mode</p>
          <p className="text-xs text-muted-foreground">
            {theme === "dark" ? "On" : "Off"} · switch the app's appearance
          </p>
        </div>
        <Switch
          checked={theme === "dark"}
          onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          aria-label="Toggle dark mode"
        />
      </div>

      {(() => {
        const status = user.sellerOnboarding?.status;

        switch (status) {
          case SellerVerificationStatusEnum.APPROVED:
            return (
              <>
                <Link
                  to="/seller-dashboard/manage-listings"
                  className="flex items-center gap-3 p-4 card-listing"
                >
                  <div className="flex items-center justify-center size-10 rounded-xl bg-success/15 text-success">
                    <LayoutDashboard className="size-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Seller Dashboard</p>
                    <p className="text-xs text-muted-foreground">
                      Your ads and old ads
                    </p>
                  </div>
                </Link>

                <Link
                  to={`/seller/${user.id}`}
                  className="flex items-center gap-3 p-4 card-listing"
                >
                  <div className="flex items-center justify-center size-10 rounded-xl bg-primary/15 text-primary">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      View my public seller page
                    </p>
                    <p className="text-xs text-muted-foreground">
                      See what buyers see
                    </p>
                  </div>
                </Link>

              </>
            );

          case SellerVerificationStatusEnum.PENDING_REVIEW:
            return (
              <div className="flex items-center gap-3 p-4 card-listing opacity-70">
                <div className="flex items-center justify-center text-blue-500 size-10 rounded-xl bg-blue-500/15">
                  <ShieldCheck className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Application Under Review
                  </p>
                  <p className="text-xs text-muted-foreground">
                    We'll notify you once approved
                  </p>
                </div>
                {/* Pulsing dot */}
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex w-full h-full bg-blue-400 rounded-full opacity-75 animate-ping" />
                  <span className="relative inline-flex bg-blue-400 rounded-full size-2" />
                </span>
              </div>
            );

          case SellerVerificationStatusEnum.IN_PROGRESS:
            return (
              <Link
                to="/seller-onboarding/intro"
                className="flex items-center gap-3 p-4 card-listing"
              >
                <div className="flex items-center justify-center size-10 rounded-xl bg-warning/15 text-warning">
                  <ShieldCheck className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Complete Your Application
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Resume seller onboarding
                  </p>
                </div>
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex w-full h-full rounded-full opacity-75 animate-ping bg-amber-500" />
                  <span className="relative inline-flex rounded-full size-2 bg-amber-500" />
                </span>
              </Link>
            );

          case SellerVerificationStatusEnum.REJECTED:
            return (
              <Link
                to="/seller-onboarding/intro"
                className="flex items-center gap-3 p-4 card-listing"
              >
                <div className="flex items-center justify-center size-10 rounded-xl bg-destructive/15 text-destructive">
                  <ShieldCheck className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Reapply as a Seller</p>
                  <p className="text-xs text-muted-foreground">
                    Your previous application was rejected
                  </p>
                </div>
              </Link>
            );

          case SellerVerificationStatusEnum.NOT_STARTED:
          default:
            return (
              <Link
                to="/seller-onboarding/intro"
                className="flex items-center gap-3 p-4 card-listing"
              >
                <div className="flex items-center justify-center size-10 rounded-xl bg-primary/15 text-primary">
                  <ShieldCheck className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Become a Seller</p>
                  <p className="text-xs text-muted-foreground">
                    For verified NYSC corps members
                  </p>
                </div>
              </Link>
            );
        }
      })()}

      <Link to="/my-lodge" className="flex items-center gap-3 p-4 card-listing">
        <div className="flex items-center justify-center size-10 rounded-xl bg-primary/15 text-primary">
          <Home className="size-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">Corpers' Lodge</p>
          <p className="text-xs text-muted-foreground">
            Book a family house bed, or view and edit your booking
          </p>
        </div>
      </Link>

      <Link to="" className="flex items-center gap-3 p-4 card-listing">
        <div className="flex items-center justify-center size-10 rounded-xl bg-primary/15 text-primary">
          <ShieldCheck className="size-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">Start job listing</p>
          <p className="text-xs text-muted-foreground">
            For NYSC corps members
          </p>
        </div>
      </Link>

      {isAdmin(user) && (
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-3 p-4 card-listing"
        >
          <div className="flex items-center justify-center size-10 rounded-xl bg-accent/30 text-accent-foreground">
            <Settings className="size-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Admin Dashboard</p>
            <p className="text-xs text-muted-foreground">
              Manage users, listings & verifications
            </p>
          </div>
        </Link>
      )}

      {isFamilyHouseAdmin(user) && (
        <Link
          to="/family-house"
          className="flex items-center gap-3 p-4 card-listing"
        >
          <div className="flex items-center justify-center size-10 rounded-xl bg-accent/30 text-accent-foreground">
            <Home className="size-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Family House Portal</p>
            <p className="text-xs text-muted-foreground">
              Manage lodges, beds, pickup & corper bookings
            </p>
          </div>
        </Link>
      )}

      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          Get the App
        </p>
        <button
          onClick={handleAndroidInstall}
          className="flex items-center w-full gap-3 p-4 text-left transition-shadow card-listing hover:shadow-elevated"
        >
          <div className="flex items-center justify-center size-10 rounded-xl bg-success/15 text-success">
            <Download className="size-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Download for Android</p>
            <p className="text-xs text-muted-foreground">
              Install to your home screen
            </p>
          </div>
        </button>
        <Link
          to="/install-ios"
          className="flex items-center gap-3 p-4 transition-shadow card-listing hover:shadow-elevated"
        >
          <div className="flex items-center justify-center size-10 rounded-xl bg-secondary text-foreground">
            <Smartphone className="size-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Download for iOS</p>
            <p className="text-xs text-muted-foreground">
              Step-by-step guide for iPhone
            </p>
          </div>
        </Link>
      </div>

      <Button variant="outline" className="w-full h-12" onClick={handleLogout}>
        <LogOut className="mr-2 size-4" />
        Logout
      </Button>

      <Link
        to="/support"
        className="fixed z-50 flex items-center justify-center text-white transition-transform rounded-full bottom-20 right-4 size-14 bg-success shadow-elevated hover:scale-105"
      >
        <MessageCircle className="size-6" />
      </Link>
    </div>
  );
};

export default Profile;