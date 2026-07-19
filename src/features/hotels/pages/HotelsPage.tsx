import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, LoaderCircle, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { categoriesApi, categoryKeys } from "@/features/categories/api/categoriesApi";
import { HotelForm } from "@/features/hotels/components/HotelForm";
import { hotelsApi, hotelKeys } from "@/features/hotels/api/hotelsApi";
import type { Hotel, HotelPayload } from "@/features/hotels/types/hotelTypes";
import type { HotelFormValues } from "@/features/hotels/schemas/hotelSchemas";
import { Badge } from "@/shared/components/ui/badge";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";
import { getApiErrorMessage } from "@/shared/api/errors";
import { useConfirmDialog } from "@/shared/hooks/useConfirmDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

const pageSize = 10;

function nullableText(value: string) {
  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
}

function toHotelPayload(values: HotelFormValues): HotelPayload {
  return {
    name: values.name,
    description: values.description,
    address: nullableText(values.address),
    city: nullableText(values.city),
    country: nullableText(values.country),
    stars: values.stars,
    active: values.active,
    categoryId: values.categoryId,
  };
}

function formatLocation(hotel: Hotel) {
  return [hotel.city, hotel.country].filter(Boolean).join(", ") || "Not set";
}

export function HotelsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { confirm, confirmDialog } = useConfirmDialog();

  const hotelListParams = {
    page,
    size: pageSize,
    sort: "id,asc",
  };

  const hotelsQuery = useQuery({
    queryKey: hotelKeys.list(hotelListParams),
    queryFn: () => hotelsApi.list(hotelListParams),
  });

  const categoriesQuery = useQuery({
    queryKey: categoryKeys.lists(),
    queryFn: categoriesApi.list,
  });

  const createHotelMutation = useMutation({
    mutationFn: hotelsApi.create,
    onSuccess: async () => {
      setPage(0);
      await queryClient.invalidateQueries({ queryKey: hotelKeys.all });
    },
  });

  const updateHotelMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: HotelFormValues }) => {
      if (!editingHotel) {
        throw new Error("No hotel selected");
      }

      return hotelsApi.update(id, {
        ...toHotelPayload(values),
        version: editingHotel.version,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.all });
    },
  });

  const deleteHotelMutation = useMutation({
    mutationFn: hotelsApi.remove,
    onSuccess: async () => {
      const hotelsOnCurrentPage = hotelsQuery.data?.content.length ?? 0;

      if (hotelsOnCurrentPage <= 1 && page > 0) {
        setPage((currentPage) => currentPage - 1);
      }

      await queryClient.invalidateQueries({ queryKey: hotelKeys.all });
    },
  });

  const hotelsPage = hotelsQuery.data;
  const hotels = hotelsPage?.content ?? [];
  const categories = categoriesQuery.data ?? [];
  const isSubmitting = createHotelMutation.isPending || updateHotelMutation.isPending;
  const isShowingForm = isFormOpen || Boolean(editingHotel);
  const loadError = hotelsQuery.isError
    ? getApiErrorMessage(hotelsQuery.error, "Unable to load hotels.")
    : null;
  const categoryLoadError = categoriesQuery.isError
    ? getApiErrorMessage(categoriesQuery.error, "Unable to load categories.")
    : null;

  function openCreateForm() {
    setEditingHotel(null);
    setIsFormOpen(true);
    setActionError(null);
  }

  function closeForm() {
    setEditingHotel(null);
    setIsFormOpen(false);
  }

  async function handleSubmit(values: HotelFormValues) {
    if (editingHotel) {
      await updateHotelMutation.mutateAsync({ id: editingHotel.id, values });
      toast.success("Hotel updated");
    } else {
      await createHotelMutation.mutateAsync(toHotelPayload(values));
      toast.success("Hotel created");
    }

    closeForm();
  }

  async function handleDelete(hotel: Hotel) {
    const confirmed = await confirm({
      confirmLabel: "Delete",
      description: `This will permanently delete "${hotel.name}" from the hotel catalog.`,
      title: "Delete hotel",
    });

    if (!confirmed) {
      return;
    }

    setActionError(null);

    try {
      await deleteHotelMutation.mutateAsync(hotel.id);
      toast.success("Hotel deleted");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to delete hotel.");
      setActionError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotels"
        description="Manage the hotel catalog exposed by the Spring Boot API."
        actions={
          <Button disabled={categoriesQuery.isLoading || categories.length === 0} onClick={openCreateForm}>
            <Plus size={17} aria-hidden="true" />
            New hotel
          </Button>
        }
      />

      {categoryLoadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{categoryLoadError}</p>
          <Button
            className="mt-3"
            onClick={() => void categoriesQuery.refetch()}
            type="button"
            variant="secondary"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Retry categories
          </Button>
        </section>
      ) : null}

      {!categoriesQuery.isLoading && categories.length === 0 ? (
        <EmptyState
          title="No categories available"
          description="Create a category before adding hotels."
        />
      ) : null}

      {isShowingForm ? (
        <HotelForm
          categories={categories}
          hotel={editingHotel}
          isSubmitting={isSubmitting}
          onCancel={closeForm}
          onSubmit={handleSubmit}
        />
      ) : null}

      {loadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{loadError}</p>
          <Button
            className="mt-3"
            onClick={() => void hotelsQuery.refetch()}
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
        <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow className="border-t-0">
                <TableHead>Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Stars</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Version</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hotelsQuery.isLoading ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={7}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading hotels
                    </span>
                  </TableCell>
                </TableRow>
              ) : null}

              {!hotelsQuery.isLoading && hotels.length === 0 ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={7}>
                    No hotels found.
                  </TableCell>
                </TableRow>
              ) : null}

              {hotels.map((hotel) => (
                <TableRow key={hotel.id}>
                  <TableCell className="max-w-[260px]">
                    <p className="font-medium text-[#172026]">{hotel.name}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#667782]">
                      {hotel.description}
                    </p>
                  </TableCell>
                  <TableCell className="text-[#52616b]">{formatLocation(hotel)}</TableCell>
                  <TableCell className="text-[#52616b]">{hotel.stars} stars</TableCell>
                  <TableCell className="text-[#52616b]">{hotel.categoryName}</TableCell>
                  <TableCell>
                    <Badge className={hotel.active ? "bg-[#dff3ea] text-[#176348]" : "bg-[#edf1f2] text-[#52616b]"}>
                      {hotel.active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[#667782]">{hotel.version}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        className="px-3"
                        onClick={() => {
                          setEditingHotel(hotel);
                          setIsFormOpen(false);
                          setActionError(null);
                        }}
                        type="button"
                        variant="secondary"
                      >
                        <Edit size={16} aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        className="px-3"
                        disabled={deleteHotelMutation.isPending}
                        onClick={() => void handleDelete(hotel)}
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

        <div className="flex flex-col gap-3 border-t border-[#e4eaec] px-4 py-3 text-sm text-[#52616b] sm:flex-row sm:items-center sm:justify-between">
          <span>
            Page {page + 1} of {Math.max(hotelsPage?.totalPages ?? 1, 1)} ·{" "}
            {hotelsPage?.totalElements ?? 0} hotels
          </span>
          <div className="flex gap-2">
            <Button
              disabled={!hotelsPage?.hasPrevious || hotelsQuery.isFetching}
              onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 0))}
              type="button"
              variant="secondary"
            >
              Previous
            </Button>
            <Button
              disabled={!hotelsPage?.hasNext || hotelsQuery.isFetching}
              onClick={() => setPage((currentPage) => currentPage + 1)}
              type="button"
              variant="secondary"
            >
              Next
            </Button>
          </div>
        </div>
      </section>

      {!hotelsQuery.isLoading && hotels.length === 0 ? (
        <EmptyState
          title="No hotels loaded"
          description="Create the first hotel after at least one category exists."
          action={
            categories.length > 0 ? (
              <Button onClick={openCreateForm}>
                <Plus size={17} aria-hidden="true" />
                New hotel
              </Button>
            ) : null
          }
        />
      ) : null}

      {confirmDialog}
    </div>
  );
}
