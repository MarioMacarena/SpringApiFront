import { ResourceShell } from "@/shared/components/ResourceShell";

export function HotelsPage() {
  return (
    <ResourceShell
      title="Hotels"
      description="Manage the hotel catalog exposed by the Spring Boot API."
      emptyTitle="No hotels loaded"
      emptyDescription="Hotel data will be loaded from /api/hotels in the catalog phase."
      columns={["Name", "City", "Stars", "Category", "Status", "Actions"]}
    />
  );
}
