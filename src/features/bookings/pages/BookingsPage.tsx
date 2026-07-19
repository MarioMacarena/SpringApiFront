import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, LoaderCircle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { bookingsApi, bookingKeys } from "@/features/bookings/api/bookingsApi";
import type { Booking, BookingStatus } from "@/features/bookings/types/bookingTypes";
import { getApiErrorMessage } from "@/shared/api/errors";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { useConfirmDialog } from "@/shared/hooks/useConfirmDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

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

const statusClass: Record<BookingStatus, string> = {
  CANCELLED: "bg-[#fde2df] text-[#8f1f18]",
  CONFIRMED: "bg-[#dff3ea] text-[#176348]",
  PENDING: "bg-[#fff3d6] text-[#7a5400]",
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
  const { confirm, confirmDialog } = useConfirmDialog();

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
    const confirmed = await confirm({
      confirmLabel: "Cancel booking",
      description: `This will cancel booking #${booking.id} for ${booking.hotelName}.`,
      title: "Cancel booking",
    });

    if (!confirmed) {
      return;
    }

    setActionError(null);

    try {
      await cancelBookingMutation.mutateAsync(booking.id);
      toast.success("Booking cancelled");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to cancel booking.");
      setActionError(message);
      toast.error(message);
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

      <section className="overflow-hidden rounded-md border border-[#dbe3e6] bg-white shadow-sm">
        <Table className="min-w-[980px]">
            <TableHeader>
              <TableRow className="border-t-0">
                <TableHead>Guest</TableHead>
                <TableHead>Hotel</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Guests</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsQuery.isLoading ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={9}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading bookings
                    </span>
                  </TableCell>
                </TableRow>
              ) : null}

              {!bookingsQuery.isLoading && bookings.length === 0 ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={9}>
                    No bookings found.
                  </TableCell>
                </TableRow>
              ) : null}

              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <p className="font-medium text-[#172026]">{booking.userEmail}</p>
                    <p className="mt-1 text-xs text-[#667782]">User #{booking.userId}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#172026]">{booking.hotelName}</p>
                    <p className="mt-1 text-xs text-[#667782]">Hotel #{booking.hotelId}</p>
                  </TableCell>
                  <TableCell className="text-[#52616b]">
                    {booking.roomNumber}{" "}
                    <span className="text-xs text-[#8a98a0]">#{booking.roomId}</span>
                  </TableCell>
                  <TableCell className="text-[#52616b]">
                    {formatBookingRange(booking)}
                  </TableCell>
                  <TableCell className="text-[#52616b]">{booking.guests}</TableCell>
                  <TableCell className="text-[#52616b]">
                    {currencyFormatter.format(booking.totalPrice)}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusClass[booking.status]}>{booking.status}</Badge>
                  </TableCell>
                  <TableCell className="text-[#52616b]">
                    {formatDateTime(booking.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        className="px-3"
                        disabled={
                          booking.status === "CANCELLED" || cancelBookingMutation.isPending
                        }
                        onClick={() => void handleCancel(booking)}
                        type="button"
                        variant="destructive"
                      >
                        <Ban size={16} aria-hidden="true" />
                        Cancel
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </section>

      {!bookingsQuery.isLoading && bookings.length === 0 ? (
        <EmptyState
          title="No bookings loaded"
          description="Reservations created through the API will appear here."
        />
      ) : null}

      {confirmDialog}
    </div>
  );
}
