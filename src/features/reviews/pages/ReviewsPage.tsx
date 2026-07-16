import { ResourceShell } from "@/shared/components/ResourceShell";

export function ReviewsPage() {
  return (
    <ResourceShell
      title="Reviews"
      description="Moderate guest reviews for hotels."
      emptyTitle="No reviews loaded"
      emptyDescription="Reviews will be connected to /api/reviews/hotel/{hotelId} in the moderation phase."
      columns={["Guest", "Hotel", "Rating", "Comment", "Created", "Actions"]}
    />
  );
}
