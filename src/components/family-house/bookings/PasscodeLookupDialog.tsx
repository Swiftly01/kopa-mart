import { useState } from "react";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useGetBookingByPasscode from "@/hooks/family-house/queries/useGetBookingByPasscode";
import { BookingStatusBadge } from "./BookingStatusBadges";
import CorperAvatar from "./CorperAvatar";

// gate scanner: type or paste the passcode shown on the corper's phone
export default function PasscodeLookupDialog({
  open,
  onClose,
  onOpenBooking,
}: {
  open: boolean;
  onClose: () => void;
  onOpenBooking: (bookingId: string) => void;
}) {
  const [input, setInput] = useState("");
  const [code, setCode] = useState("");
  const { data, isFetching, isError } = useGetBookingByPasscode(code);

  const close = () => {
    setInput("");
    setCode("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>Scan corper passcode</DialogTitle>
          <DialogDescription>Enter the code shown on arrival, e.g. CL-EDE-2026-8942B.</DialogDescription>
        </DialogHeader>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setCode(input.trim().toUpperCase());
          }}
        >
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="CL-EDE-2026-XXXXX" className="font-mono" autoFocus />
          <Button type="submit" disabled={!input.trim() || isFetching}>
            <ScanLine /> Find
          </Button>
        </form>

        {isError && code && <p className="text-sm text-destructive">No booking with that passcode in your house.</p>}
        {data && (
          <div className="flex items-center gap-3 p-3 border rounded-xl">
            <CorperAvatar name={data.fullName} url={data.profilePictureUrl} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{data.fullName}</p>
              <p className="text-[11px] text-muted-foreground truncate">{data.lodge.name}</p>
            </div>
            <BookingStatusBadge booking={data} />
            <Button size="sm" onClick={() => { onOpenBooking(data.id); close(); }}>Open</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
