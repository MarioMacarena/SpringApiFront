import { ResourceShell } from "@/shared/components/ResourceShell";

export function RoomsPage() {
  return (
    <ResourceShell
      title="Rooms"
      description="Manage room inventory, price, capacity and availability."
      emptyTitle="No rooms loaded"
      emptyDescription="Room data will be connected to /api/rooms after hotels are integrated."
      columns={["Room", "Hotel", "Type", "Capacity", "Price", "Available", "Actions"]}
    />
  );
}
