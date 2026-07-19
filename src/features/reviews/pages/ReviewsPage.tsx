import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, RefreshCw, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { hotelsApi, hotelKeys } from "@/features/hotels/api/hotelsApi";
import { reviewsApi, reviewKeys } from "@/features/reviews/api/reviewsApi";
import type { Review } from "@/features/reviews/types/reviewTypes";
import { getApiErrorMessage } from "@/shared/api/errors";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";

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
    if (!window.confirm(`Delete review from ${review.userEmail} for ${review.hotelName}?`)) {
      return;
    }

    setActionError(null);

    try {
      await deleteReviewMutation.mutateAsync(review.id);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to delete review."));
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
          <select
            className="h-10 w-full rounded-md border border-[#cbd5d9] bg-white px-3 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15"
            disabled={hotelsQuery.isLoading || hotels.length === 0}
            onChange={(event) => {
              const nextHotelId = Number(event.target.value);
              setSelectedHotelId(nextHotelId > 0 ? nextHotelId : undefined);
              setActionError(null);
            }}
            value={selectedHotelId ?? 0}
          >
            <option value={0}>Select hotel</option>
            {hotels.map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.name}
              </option>
            ))}
          </select>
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

      <section className="rounded-md border border-[#dbe3e6] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-[#e4eaec] bg-[#f3f6f7] text-[#52616b]">
              <tr>
                <th className="px-4 py-3 font-medium">Guest</th>
                <th className="px-4 py-3 font-medium">Hotel</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Comment</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviewsQuery.isLoading ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={6}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading reviews
                    </span>
                  </td>
                </tr>
              ) : null}

              {!selectedHotelId ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={6}>
                    Select a hotel to load reviews.
                  </td>
                </tr>
              ) : null}

              {selectedHotelId && !reviewsQuery.isLoading && reviews.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={6}>
                    No reviews found for this hotel.
                  </td>
                </tr>
              ) : null}

              {reviews.map((review) => (
                <tr className="border-t border-[#edf1f2]" key={review.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#172026]">{review.userEmail}</p>
                    <p className="mt-1 text-xs text-[#667782]">User #{review.userId}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#172026]">{review.hotelName}</p>
                    <p className="mt-1 text-xs text-[#667782]">Hotel #{review.hotelId}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Rating value={review.rating} />
                  </td>
                  <td className="max-w-[360px] px-4 py-3 text-[#52616b]">
                    <p className="line-clamp-3">{review.comment}</p>
                  </td>
                  <td className="px-4 py-3 text-[#52616b]">
                    {formatDateTime(review.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <Button
                        className="px-3"
                        disabled={deleteReviewMutation.isPending}
                        onClick={() => void handleDelete(review)}
                        type="button"
                        variant="danger"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedHotelId && !reviewsQuery.isLoading && reviews.length === 0 ? (
        <EmptyState
          title="No reviews loaded"
          description="Reviews submitted for the selected hotel will appear here."
        />
      ) : null}
    </div>
  );
}
