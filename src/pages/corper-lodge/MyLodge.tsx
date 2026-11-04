import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import LodgeHeader from "@/components/corper-lodge/common/LodgeHeader";
import BookingOverview from "@/components/corper-lodge/my-booking/BookingOverview";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import useGetMyBookings from "@/hooks/corper-lodge/queries/useGetMyBookings";
import { isActiveBooking } from "@/lib/corper-lodge/bookingForm";
import { BOOKING_STATUS } from "@/lib/family-house/statusStyles";

// /my-lodge: my current booking on top, earlier ones below
export default function MyLodge() {
  const { data, isLoading, isError, refetch } = useGetMyBookings({ limit: 20 });
  const bookings = data?.data ?? [];
  const active = bookings.find((b) => isActiveBooking(b.status));
  const history = bookings.filter((b) => b !== active);

  return (
    <div className="max-w-2xl px-4 pt-6 pb-8 mx-auto space-y-5">
      <LodgeHeader title="My Lodge Booking" subtitle="View or edit what you submitted, or cancel your bed request." />
      <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
        {active ? (
          <div className="space-y-3">
            <BookingOverview booking={active} />
            <Button asChild className="w-full">
              <Link to={`/my-lodge/${active.id}`}>Open booking details</Link>
            </Button>
          </div>
        ) : (
          <EmptyState
            title="You have no active lodge booking"
            hint="Browse family houses near camp and reserve a bed."
            action={<Button asChild size="sm"><Link to="/lodges">Browse lodges</Link></Button>}
          />
        )}

        {history.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">Earlier bookings</h2>
            <ul className="space-y-2">
              {history.map((booking) => (
                <li key={booking.id}>
                  <Link to={`/my-lodge/${booking.id}`} className="flex items-center justify-between gap-3 p-3 text-xs border rounded-xl hover:border-primary/40">
                    <span className="min-w-0">
                      <span className="block font-semibold truncate">{booking.lodge.name}</span>
                      <span className="text-muted-foreground">{new Date(booking.createdAt).toLocaleDateString()}</span>
                    </span>
                    <StatusBadge style={BOOKING_STATUS[booking.status]} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </QueryState>
    </div>
  );
}
