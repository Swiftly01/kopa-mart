import { useState } from "react";
import { Copy, FileText, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import useLodgeContext from "@/hooks/family-house/custom/useLodgeContext";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import useGetBooking from "@/hooks/family-house/queries/useGetBooking";
import { useIsMobile } from "@/hooks/use-mobile";
import appToast from "@/lib/appToast";
import { formatTime } from "@/lib/family-house/time";
import type { Booking } from "@/types/familyHouseBooking";
import ContactButtons from "../common/ContactButtons";
import QueryState from "../common/QueryState";
import { onActionError } from "../common/useServerErrors";
import TransitActions from "../pickup/TransitActions";
import AssignBedDialog from "./AssignBedDialog";
import { BookingStatusBadge, DocumentsBadge, TransitBadge } from "./BookingStatusBadges";
import CorperAvatar from "./CorperAvatar";
import RejectBookingDialog from "./RejectBookingDialog";

const Item = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="p-2.5 rounded-lg bg-secondary/50">
    <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
    <p className="text-xs font-medium">{value || "Not set"}</p>
  </div>
);

function DossierBody({ booking }: { booking: Booking }) {
  const { lodge } = useLodgeContext();
  const { confirm, checkIn, verifyDocuments } = useBookingActions();
  const [rejecting, setRejecting] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const run = (m: typeof confirm, message: string) =>
    m.mutate(booking.id, { onSuccess: () => appToast({ title: message }), onError: onActionError });

  const { bedSlot, pickup, nextOfKin } = booking;
  const open = booking.status === "pending" || booking.status === "confirmed" || booking.status === "checked_in";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <CorperAvatar name={booking.fullName} url={booking.profilePictureUrl} className="size-14" />
        <div className="min-w-0">
          <p className="font-semibold truncate">{booking.fullName}</p>
          <p className="text-xs text-muted-foreground">{booking.callUpNumber}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            <BookingStatusBadge booking={booking} />
            <TransitBadge booking={booking} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 p-3 border rounded-xl bg-primary/5">
        <div className="min-w-0">
          <p className="text-[10px] uppercase text-muted-foreground">Gate admission passcode</p>
          <p className="font-mono text-sm font-bold truncate">{booking.passcode}</p>
        </div>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Copy passcode"
          onClick={() => navigator.clipboard?.writeText(booking.passcode).then(() => appToast({ title: "Passcode copied" }))}
        >
          <Copy />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Item
          label="Wing & bed"
          value={bedSlot ? `${bedSlot.room ? bedSlot.room.name + " · " : ""}${bedSlot.code} (${bedSlot.bunkType})` : "Unassigned"}
        />
        <Item label="Lights-out" value={booking.lightsOutRoutine} />
        <Item
          label="Pickup group"
          value={pickup?.batch ? `${pickup.batch.label} (${formatTime(pickup.batch.startTime)})` : "Self-arrival"}
        />
        <Item label="Welfare need" value={booking.welfareNeed} />
        <Item label="Luggage" value={booking.luggageNote} />
        <Item label="Morning routine" value={booking.morningRoutine} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold">Uploaded call-up / posting slip</p>
          <DocumentsBadge booking={booking} />
        </div>
        {booking.documents.length === 0 ? (
          <p className="text-xs text-muted-foreground">No document uploaded yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2">
            {booking.documents.map((doc) => (
              <li key={doc.id}>
                <a href={doc.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-2 overflow-hidden text-xs border rounded-lg hover:border-primary/40">
                  {["jpg", "jpeg", "png", "webp"].includes(doc.format.toLowerCase()) ? (
                    <img src={doc.url} alt={doc.fileName} className="object-cover rounded size-10 shrink-0" />
                  ) : (
                    <FileText className="size-5 shrink-0 text-muted-foreground" />
                  )}
                  <span className="truncate">{doc.fileName}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {booking.documentsStatus === "pending" && (
          <Button size="sm" variant="outline" disabled={verifyDocuments.isPending} onClick={() => run(verifyDocuments, "Documents verified")}>
            <ShieldCheck /> Mark documents verified
          </Button>
        )}
      </div>

      {nextOfKin?.name && (
        <div className="flex items-center justify-between gap-2 p-3 border rounded-xl">
          <div className="min-w-0">
            <p className="text-[10px] uppercase text-muted-foreground">Next of kin</p>
            <p className="text-xs font-medium truncate">
              {nextOfKin.name}
              {nextOfKin.relation && ` (${nextOfKin.relation})`}
            </p>
          </div>
          <ContactButtons phone={nextOfKin.phone} size="icon" />
        </div>
      )}

      {booking.status === "rejected" && booking.rejectionReason && (
        <p className="p-3 text-xs rounded-xl bg-destructive/10 text-destructive">Rejected: {booking.rejectionReason}</p>
      )}

      <div className="flex flex-col gap-2">
        {booking.status === "pending" && (
          <div className="flex gap-2">
            <Button className="flex-1" disabled={confirm.isPending} onClick={() => run(confirm, "Booking confirmed")}>
              {confirm.isPending && <Loader2 className="animate-spin" />} Confirm booking
            </Button>
            <Button variant="outline" className="flex-1 text-destructive" onClick={() => setRejecting(true)}>
              Reject
            </Button>
          </div>
        )}
        {booking.status === "confirmed" && (
          <Button className="bg-gradient-primary" disabled={checkIn.isPending} onClick={() => run(checkIn, "Admitted, lodge key issued")}>
            {checkIn.isPending ? <Loader2 className="animate-spin" /> : <KeyRound />} Admit & issue lodge key
          </Button>
        )}
        {open && lodge.bedSlotsEnabled && (
          <Button variant="outline" onClick={() => setAssigning(true)}>
            {bedSlot ? "Reallocate bed" : "Assign bed"}
          </Button>
        )}
        <div className="flex flex-wrap gap-2">
          <TransitActions booking={booking} />
          <ContactButtons whatsappLink={booking.whatsappLink} phone={booking.whatsappPhone} />
        </div>
      </div>

      <RejectBookingDialog bookingId={rejecting ? booking.id : null} corperName={booking.fullName} onClose={() => setRejecting(false)} />
      <AssignBedDialog booking={assigning ? { id: booking.id, fullName: booking.fullName, gender: booking.gender, hasBed: Boolean(booking.bedSlot) } : null} lodgeId={lodge.id} onClose={() => setAssigning(false)} />
    </div>
  );
}

// "Inspection dossier": a bottom sheet on phones, a side panel on larger screens
export default function BookingDossier({
  bookingId,
  onClose,
}: {
  bookingId: string | null;
  onClose: () => void;
}) {
  const isMobile = useIsMobile();
  const { data, isLoading, isError, refetch } = useGetBooking(bookingId);

  return (
    <Sheet open={Boolean(bookingId)} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={isMobile ? "max-h-[90vh] overflow-y-auto rounded-t-2xl" : "w-full sm:max-w-md overflow-y-auto"}
      >
        <SheetHeader className="mb-4 text-left">
          <SheetTitle>Inspection dossier</SheetTitle>
          <SheetDescription>Check the corper, then admit or hold.</SheetDescription>
        </SheetHeader>
        <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
          {data && <DossierBody booking={data} />}
        </QueryState>
      </SheetContent>
    </Sheet>
  );
}
