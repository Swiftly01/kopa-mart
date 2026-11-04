import { isActiveBooking } from "@/lib/corper-lodge/bookingForm";
import useGetMyBookings from "../queries/useGetMyBookings";

// a corper holds one active booking at a time, so this is "the" booking or undefined
export default function useActiveBooking() {
  const { data, isLoading } = useGetMyBookings({ limit: 20 });
  const booking = data?.data.find((b) => isActiveBooking(b.status));
  return { booking, isLoading };
}
