import { AppLayout } from "@/components/AppLayout";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import LodgeBrowse from "./pages/corper-lodge/LodgeBrowse.tsx";
import BookLodge from "./pages/corper-lodge/BookLodge.tsx";
import MyLodge from "./pages/corper-lodge/MyLodge.tsx";
import MyBookingDetail from "./pages/corper-lodge/MyBookingDetail.tsx";
import EditMyBooking from "./pages/corper-lodge/EditMyBooking.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import ResetPasswordForm from "./components/ResetPasswordForm.tsx";
import NotificationPermissionPrompt from "./components/ui/NotificationPermissionPrompt.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import AdminListingDetail from "./pages/admin/AdminListingDetail.tsx";
import CategoryDetailPage from "./pages/admin/CategoryDetailPage..tsx";
import CategoryForm from "./pages/admin/CategoryForm.tsx";
import CategoryListPage from "./pages/admin/CategoryListPage.tsx";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminListingsPage from "./pages/admin/Listings";
import AdsReview from "./pages/admin/ads/AdsReview";
import AdReviewDetail from "./pages/admin/ads/AdReviewDetail";
import AdAdminEdit from "./pages/admin/ads/AdAdminEdit";
import AdDetail from "./pages/ads/AdDetail";
import SellerGate from "./components/post-ad/SellerGate";
import MyAdDetail from "./pages/post-ad/MyAdDetail";
import EditAd from "./pages/post-ad/EditAd";
import AdminSettings from "./pages/admin/Settings";
import UserDetailPage from "./pages/admin/UserDetailPage.tsx";
import AdminUsers from "./pages/admin/Users";
import AdminVerify from "./pages/admin/Verification";
import VerificationDetailPage from "./pages/admin/VerificationDetailPage.tsx";
import AuthSuccess from "./pages/AuthSucces.tsx";
import Forgot from "./pages/forgot.tsx";
import Index from "./pages/Index";
import InstallIOS from "./pages/InstallIOS";
import ListingDetail from "./pages/ListingDetail";
import Listings from "./pages/Listings";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound.tsx";
import Profile from "./pages/Profile";
import Saved from "./pages/Saved";
import CreateListing from "./pages/seller-dashboard/CreateListing";
import ManageListingsGate from "./pages/seller-dashboard/ManageListingsGate";
import ProductDetailPage from "./pages/seller-dashboard/ProductDetailPage.tsx";
import OnbApply from "./pages/seller-onboarding/Apply";
import OnbFaceScan from "./pages/seller-onboarding/FaceScan.tsx";
import OnbIntro from "./pages/seller-onboarding/Intro";
import OnbPending from "./pages/seller-onboarding/Pending";
import OnbStoreProfile from "./pages/seller-onboarding/StoreProfile";
import SellerProfile from "./pages/SellerProfile";
import WriteReview from "./pages/WriteReview";
import Signup from "./pages/Signup";
import Support from "./pages/Support";
import VerifyEmail from "./pages/VerifyEmail";
import Notification from "./pages/Notification.tsx";
import AdminNotifications from "./pages/admin/AdminNotifications.tsx";
import NotificationPushListener from "./components/ui/NotificationPushListener.tsx";
import { ChatSocketProvider } from "./context/ChatSocketContext.tsx";
import { CallProvider } from "./context/CallContext.tsx";
import { GlobalCallOverlay } from "./components/calls/GlobalCallOverlay.tsx";
import MessagesPage from "./pages/messages/MessagesPage.tsx";
import ChatRoomPage from "./pages/messages/ChatRoomPage.tsx";
import VideoCallPage from "./pages/calls/VideoCallPage.tsx";
import ChooseCategory from "./pages/post-ad/ChooseCategory.tsx";
import PostAdForm from "./pages/post-ad/PostAdForm.tsx";
import MyAds from "./pages/post-ad/MyAds.tsx";
import FamilyHouseShell from "./components/family-house/FamilyHouseShell.tsx";
import LodgeLayout from "./components/family-house/LodgeLayout.tsx";
import Lodges from "./pages/family-house/Lodges.tsx";
import LodgeSetup from "./pages/family-house/LodgeSetup.tsx";
import LodgeBookings from "./pages/family-house/LodgeBookings.tsx";
import LodgeInventory from "./pages/family-house/LodgeInventory.tsx";
import LodgePickup from "./pages/family-house/LodgePickup.tsx";
import FamilyHouses from "./pages/admin/family-houses/FamilyHouses.tsx";
import FamilyHouseDetail from "./pages/admin/family-houses/FamilyHouseDetail.tsx";
import FamilyHouseApplications from "./pages/admin/family-houses/Applications.tsx";
import FamilyHouseApplicationDetail from "./pages/admin/family-houses/ApplicationDetail.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner  />
      <BrowserRouter>
        <AuthProvider>
          <ChatSocketProvider>
          <CallProvider>
          <NotificationPermissionPrompt />
          <NotificationPushListener />
          <GlobalCallOverlay />
          <AppLayout>
            <Routes>
              <Route path="/" element={<Index />} />

              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/auth/success" element={<AuthSuccess />} />
              <Route path="/forgot" element={<Forgot />} />
              <Route path="/reset-password" element={<ResetPasswordForm />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/support" element={<Support />} />
              <Route path="/install-ios" element={<InstallIOS />} />
              <Route
                element={
                  <ProtectedRoute>
                    <Outlet />
                  </ProtectedRoute>
                }
              >
                <Route path="/notifications" element={<Notification />} />
                <Route path="/messages" element={<MessagesPage />} />
                <Route path="/messages/:conversationId" element={<ChatRoomPage />} />
                <Route path="/call/:callId" element={<VideoCallPage />} />
                <Route path="/seller-onboarding/intro" element={<OnbIntro />} />
                <Route path="/seller-onboarding/apply" element={<OnbApply />} />
                <Route
                  path="/seller-onboarding/face-scan"
                  element={<OnbFaceScan />}
                />
                <Route
                  path="/seller-onboarding/store-profile"
                  element={<OnbStoreProfile />}
                />

                <Route
                  path="/seller-onboarding/pending"
                  element={<OnbPending />}
                />
                <Route
                  path="/seller-dashboard/manage-listings"
                  element={<ManageListingsGate />}
                />
                {/* posting moved to the ad form; the old create page now redirects */}
                <Route
                  path="/seller-dashboard/create-listing"
                  element={<Navigate to="/post-ad" replace />}
                />
                <Route
                  path="/seller-dashboard/edit-listing/:id"
                  element={<CreateListing />}
                />
                <Route
                  path="/seller-dashboard/listing/:id"
                  element={<ProductDetailPage />}
                />
                <Route path="/post-ad" element={<SellerGate><ChooseCategory /></SellerGate>} />
                <Route path="/post-ad/:categoryId" element={<SellerGate><PostAdForm /></SellerGate>} />
                <Route path="/my-ads" element={<MyAds />} />
                <Route path="/my-ads/:id" element={<MyAdDetail />} />
                <Route path="/my-ads/:id/edit" element={<EditAd />} />
                <Route path="/ad/:slug" element={<AdDetail />} />
                <Route path="/ad/:slug/review" element={<WriteReview />} />
                <Route path="/admin/ads" element={<AdsReview />} />
                <Route path="/admin/ads/:id" element={<AdReviewDetail />} />
                <Route path="/admin/ads/:id/edit" element={<AdAdminEdit />} />
                <Route path="/saved" element={<Saved />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/listings" element={<Listings />} />
                <Route path="/listing/:slug" element={<ListingDetail />} />
                <Route path="/listing/:slug/review" element={<WriteReview />} />
                <Route path="/seller/:id" element={<SellerProfile />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route
                  path="/admin/seller-verification/:userId"
                  element={<VerificationDetailPage />}
                />
                <Route
                  path="/admin/users/:userId"
                  element={<UserDetailPage />}
                />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/listings" element={<AdminListingsPage />} />
                <Route
                  path="/admin/listings/:slug"
                  element={<AdminListingDetail />}
                />
                <Route
                  path="/admin/seller-verification"
                  element={<AdminVerify />}
                />
                <Route path="/admin/settings" element={<AdminSettings />} />
                <Route
                  path="/admin/categories/new"
                  element={<CategoryForm />}
                />
                <Route
                  path="/admin/categories"
                  element={<CategoryListPage />}
                />
                <Route
                  path="/admin/categories/:id"
                  element={<CategoryDetailPage />}
                />
                <Route
                  path="/admin/notifications"
                  element={<AdminNotifications />}
                />
                {/* family house, super admin: houses, their admins and the application queue */}
                <Route path="/admin/family-houses" element={<FamilyHouses />} />
                <Route
                  path="/admin/family-houses/:houseId"
                  element={<FamilyHouseDetail />}
                />
                <Route
                  path="/admin/family-house-applications"
                  element={<FamilyHouseApplications />}
                />
                <Route
                  path="/admin/family-house-applications/:applicationId"
                  element={<FamilyHouseApplicationDetail />}
                />
                {/* family house: the exco's lodge portal (house admins only) */}
                {/* corper side: browse lodges, book a bed, view / edit / cancel it */}
                <Route path="/lodges" element={<LodgeBrowse />} />
                <Route path="/lodges/:lodgeId/book" element={<BookLodge />} />
                <Route path="/my-lodge" element={<MyLodge />} />
                <Route path="/my-lodge/:bookingId" element={<MyBookingDetail />} />
                <Route path="/my-lodge/:bookingId/edit" element={<EditMyBooking />} />
                <Route path="/family-house" element={<FamilyHouseShell />}>
                  <Route index element={<Lodges />} />
                  <Route path="lodges/:lodgeId" element={<LodgeLayout />}>
                    <Route index element={<Navigate to="setup" replace />} />
                    <Route path="setup" element={<LodgeSetup />} />
                    <Route path="bookings" element={<LodgeBookings />} />
                    <Route path="inventory" element={<LodgeInventory />} />
                    <Route path="pickup" element={<LodgePickup />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppLayout>
          </CallProvider>
          </ChatSocketProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;