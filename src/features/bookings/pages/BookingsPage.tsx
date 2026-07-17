import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, LoaderCircle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { bookingsApi, bookingKeys } from "@/features/bookings/api/bookingsApi";
import type { Booking, BookingStatus } from "@/features/bookings/types/bookingTypes";
import { getApiErrorMessage } from "@/shared/api/errors";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  style: "currency",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  month: "short",
  year: "numeric",
});

const statusTone: Record<BookingStatus, "neutral" | "success" | "warning" | "danger"> = {
  CANCELLED: "danger",
  CONFIRMED: "success",
  PENDING: "warning",
};

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00`));
}

function formatDateTime(value: string) {
  return dateTimeFormatter.format(new Date(value));
}

function formatBookingRange(booking: Booking) {
  return `${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}`;
}

export function BookingsPage() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);

  const bookingsQuery = useQuery({
    queryKey: bookingKeys.lists(),
    queryFn: bookingsApi.list,
  });

  const cancelBookingMutation = useMutation({
    mutationFn: bookingsApi.cancel,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bookingKeys.all });
    },
  });

  const bookings = bookingsQuery.data ?? [];
  const loadError = bookingsQuery.isError
    ? getApiErrorMessage(bookingsQuery.error, "Unable to load bookings.")
    : null;

  async function handleCancel(booking: Booking) {
    if (!window.confirm(`Cancel booking #${booking.id} for ${booking.hotelName}?`)) {
      return;
    }

    setActionError(null);

    try {
      await cancelBookingMutation.mutateAsync(booking.id);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to cancel booking."));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Review reservations and cancel bookings when required."
      />

      {loadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{loadError}</p>
          <Button
            className="mt-3"
            onClick={() => void bookingsQuery.refetch()}
            type="button"
            variant="secondary"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Retry
          </Button>
        </section>
      ) : null}

      {actionError ? (
        <p className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] px-3 py-2 text-sm font-medium text-[#8f1f18]">
          {actionError}
        </p>
      ) : null}

      <section className="rounded-md border border-[#dbe3e6] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-[#e4eaec] bg-[#f3f6f7] text-[#52616b]">
              <tr>
                <th className="px-4 py-3 font-medium">Guest</th>
                <th className="px-4 py-3 font-medium">Hotel</th>
                <th className="px-4 py-3 font-medium">Room</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium">Guests</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookingsQuery.isLoading ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={9}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading bookings
                    </span>
                  </td>
                </tr>
              ) : null}

              {!bookingsQuery.isLoading && bookings.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={9}>
                    No bookings found.
                  </td>
                </tr>
              ) : null}

              {bookings.map((booking) => (
                <tr className="border-t border-[#edf1f2]" key={booking.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#172026]">{booking.userEmail}</p>
                    <p className="mt-1 text-xs text-[#667782]">User #{booking.userId}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#172026]">{booking.hotelName}</p>
                    <p className="mt-1 text-xs text-[#667782]">Hotel #{booking.hotelId}</p>
                  </td>
                  <td className="px-4 py-3 text-[#52616b]">
                    {booking.roomNumber}{" "}
                    <span className="text-xs text-[#8a98a0]">#{booking.roomId}</span>
                  </td>
                  <td className="px-4 py-3 text-[#52616b]">
                    {formatBookingRange(booking)}
                  </td>
                  <td className="px-4 py-3 text-[#52616b]">{booking.guests}</td>
                  <td className="px-4 py-3 text-[#52616b]">
                    {currencyFormatter.format(booking.totalPrice)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone[booking.status]}>{booking.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[#52616b]">
                    {formatDateTime(booking.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <Button
                        className="px-3"
                        disabled={
                          booking.status === "CANCELLED" || cancelBookingMutation.isPending
                        }
                        onClick={() => void handleCancel(booking)}
                        type="button"
                        variant="danger"
                      >
                        <Ban size={16} aria-hidden="true" />
                        Cancel
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {!bookingsQuery.isLoading && bookings.length === 0 ? (
        <EmptyState
          title="No bookings loaded"
          description="Reservations created through the API will appear here."
        />
      ) : null}
    </div>
  );
}
