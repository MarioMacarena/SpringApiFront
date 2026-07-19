import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, RefreshCw, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { hotelsApi, hotelKeys } from "@/features/hotels/api/hotelsApi";
import { reviewsApi, reviewKeys } from "@/features/reviews/api/reviewsApi";
import type { Review } from "@/features/reviews/types/reviewTypes";
import { getApiErrorMessage } from "@/shared/api/errors";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useConfirmDialog } from "@/shared/hooks/useConfirmDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

const hotelSelectParams = {
  page: 0,
  size: 100,
  sort: "name,asc",
};

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  month: "short",
  year: "numeric",
});

function formatDateTime(value: string) {
  return dateTimeFormatter.format(new Date(value));
}

function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-medium text-[#7a5400]">
      <Star className="fill-[#f7b500] text-[#f7b500]" size={16} aria-hidden="true" />
      {value}/5
    </span>
  );
}

export function ReviewsPage() {
  const queryClient = useQueryClient();
  const [selectedHotelId, setSelectedHotelId] = useState<number | undefined>();
  const [actionError, setActionError] = useState<string | null>(null);
  const { confirm, confirmDialog } = useConfirmDialog();

  const hotelsQuery = useQuery({
    queryKey: hotelKeys.list(hotelSelectParams),
    queryFn: () => hotelsApi.list(hotelSelectParams),
  });

  const reviewsQuery = useQuery({
    enabled: Boolean(selectedHotelId),
    queryKey: selectedHotelId
      ? reviewKeys.list({ hotelId: selectedHotelId })
      : reviewKeys.lists(),
    queryFn: () => reviewsApi.listByHotel({ hotelId: selectedHotelId ?? 0 }),
  });

  const deleteReviewMutation = useMutation({
    mutationFn: reviewsApi.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });

  const hotels = hotelsQuery.data?.content ?? [];
  const reviews = reviewsQuery.data ?? [];
  const hotelsLoadError = hotelsQuery.isError
    ? getApiErrorMessage(hotelsQuery.error, "Unable to load hotels.")
    : null;
  const reviewsLoadError = reviewsQuery.isError
    ? getApiErrorMessage(reviewsQuery.error, "Unable to load reviews.")
    : null;

  async function handleDelete(review: Review) {
    const confirmed = await confirm({
      confirmLabel: "Delete",
      description: `This will permanently delete the review from ${review.userEmail} for ${review.hotelName}.`,
      title: "Delete review",
    });

    if (!confirmed) {
      return;
    }

    setActionError(null);

    try {
      await deleteReviewMutation.mutateAsync(review.id);
      toast.success("Review deleted");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to delete review.");
      setActionError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Reviews" description="Moderate guest reviews for hotels." />

      {hotelsLoadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{hotelsLoadError}</p>
          <Button
            className="mt-3"
            onClick={() => void hotelsQuery.refetch()}
            type="button"
            variant="secondary"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Retry hotels
          </Button>
        </section>
      ) : null}

      <section className="rounded-md border border-[#dbe3e6] bg-white p-4 shadow-sm">
        <label className="block max-w-sm space-y-2">
          <span className="text-sm font-medium text-[#34434c]">Hotel</span>
          <Select
            disabled={hotelsQuery.isLoading || hotels.length === 0}
            onValueChange={(value) => {
              const nextHotelId = Number(value);
              setSelectedHotelId(nextHotelId > 0 ? nextHotelId : undefined);
              setActionError(null);
            }}
            value={String(selectedHotelId ?? 0)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select hotel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Select hotel</SelectItem>
              {hotels.map((hotel) => (
                <SelectItem key={hotel.id} value={String(hotel.id)}>
                  {hotel.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </section>

      {!hotelsQuery.isLoading && hotels.length === 0 ? (
        <EmptyState
          title="No hotels available"
          description="Reviews are loaded by hotel. Create hotels before moderating reviews."
        />
      ) : null}

      {reviewsLoadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{reviewsLoadError}</p>
          <Button
            className="mt-3"
            onClick={() => void reviewsQuery.refetch()}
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
        <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="border-t-0">
                <TableHead>Guest</TableHead>
                <TableHead>Hotel</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviewsQuery.isLoading ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={6}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading reviews
                    </span>
                  </TableCell>
                </TableRow>
              ) : null}

              {!selectedHotelId ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={6}>
                    Select a hotel to load reviews.
                  </TableCell>
                </TableRow>
              ) : null}

              {selectedHotelId && !reviewsQuery.isLoading && reviews.length === 0 ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={6}>
                    No reviews found for this hotel.
                  </TableCell>
                </TableRow>
              ) : null}

              {reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell>
                    <p className="font-medium text-[#172026]">{review.userEmail}</p>
                    <p className="mt-1 text-xs text-[#667782]">User #{review.userId}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#172026]">{review.hotelName}</p>
                    <p className="mt-1 text-xs text-[#667782]">Hotel #{review.hotelId}</p>
                  </TableCell>
                  <TableCell>
                    <Rating value={review.rating} />
                  </TableCell>
                  <TableCell className="max-w-[360px] text-[#52616b]">
                    <p className="line-clamp-3">{review.comment}</p>
                  </TableCell>
                  <TableCell className="text-[#52616b]">
                    {formatDateTime(review.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        className="px-3"
                        disabled={deleteReviewMutation.isPending}
                        onClick={() => void handleDelete(review)}
                        type="button"
                        variant="destructive"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </section>

      {selectedHotelId && !reviewsQuery.isLoading && reviews.length === 0 ? (
        <EmptyState
          title="No reviews loaded"
          description="Reviews submitted for the selected hotel will appear here."
        />
      ) : null}

      {confirmDialog}
    </div>
  );
}
