import { ResourceShell } from "@/shared/components/ResourceShell";

export function BookingsPage() {
  return (
    <ResourceShell
      title="Bookings"
      description="Review reservations and cancel bookings when required."
      emptyTitle="No bookings loaded"
      emptyDescription="Booking data will be connected to /api/bookings in the reservations phase."
      columns={["Guest", "Hotel", "Room", "Dates", "Total", "Status", "Actions"]}
    />
  );
}
