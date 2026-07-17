import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, LoaderCircle, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { hotelsApi, hotelKeys } from "@/features/hotels/api/hotelsApi";
import { RoomForm } from "@/features/rooms/components/RoomForm";
import { roomsApi, roomKeys } from "@/features/rooms/api/roomsApi";
import type { Room, RoomPayload } from "@/features/rooms/types/roomTypes";
import type { RoomFormValues } from "@/features/rooms/schemas/roomSchemas";
import { Badge } from "@/shared/components/ui/badge";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";
import { getApiErrorMessage } from "@/shared/api/errors";

const hotelSelectParams = {
  page: 0,
  size: 100,
  sort: "name,asc",
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  style: "currency",
});

function toRoomPayload(values: RoomFormValues): RoomPayload {
  return {
    hotelId: values.hotelId,
    roomNumber: values.roomNumber,
    type: values.type,
    pricePerNight: values.pricePerNight,
    capacity: values.capacity,
    available: values.available,
  };
}

function formatRoomType(type: string) {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

export function RoomsPage() {
  const queryClient = useQueryClient();
  const [selectedHotelId, setSelectedHotelId] = useState<number | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const roomsListParams = {
    hotelId: selectedHotelId,
  };

  const roomsQuery = useQuery({
    queryKey: roomKeys.list(roomsListParams),
    queryFn: () => roomsApi.list(roomsListParams),
  });

  const hotelsQuery = useQuery({
    queryKey: hotelKeys.list(hotelSelectParams),
    queryFn: () => hotelsApi.list(hotelSelectParams),
  });

  const createRoomMutation = useMutation({
    mutationFn: roomsApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: roomKeys.all });
    },
  });

  const updateRoomMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: RoomFormValues }) => {
      if (!editingRoom) {
        throw new Error("No room selected");
      }

      return roomsApi.update(id, {
        ...toRoomPayload(values),
        version: editingRoom.version,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: roomKeys.all });
    },
  });

  const deleteRoomMutation = useMutation({
    mutationFn: roomsApi.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: roomKeys.all });
    },
  });

  const rooms = roomsQuery.data ?? [];
  const hotels = hotelsQuery.data?.content ?? [];
  const isSubmitting = createRoomMutation.isPending || updateRoomMutation.isPending;
  const isShowingForm = isFormOpen || Boolean(editingRoom);
  const loadError = roomsQuery.isError
    ? getApiErrorMessage(roomsQuery.error, "Unable to load rooms.")
    : null;
  const hotelsLoadError = hotelsQuery.isError
    ? getApiErrorMessage(hotelsQuery.error, "Unable to load hotels.")
    : null;

  function openCreateForm() {
    setEditingRoom(null);
    setIsFormOpen(true);
    setActionError(null);
  }

  function closeForm() {
    setEditingRoom(null);
    setIsFormOpen(false);
  }

  async function handleSubmit(values: RoomFormValues) {
    if (editingRoom) {
      await updateRoomMutation.mutateAsync({ id: editingRoom.id, values });
    } else {
      await createRoomMutation.mutateAsync(toRoomPayload(values));
    }

    closeForm();
  }

  async function handleDelete(room: Room) {
    if (!window.confirm(`Delete room "${room.roomNumber}" from "${room.hotelName}"?`)) {
      return;
    }

    setActionError(null);

    try {
      await deleteRoomMutation.mutateAsync(room.id);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to delete room."));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rooms"
        description="Manage room inventory, price, capacity and availability."
        actions={
          <Button disabled={hotelsQuery.isLoading || hotels.length === 0} onClick={openCreateForm}>
            <Plus size={17} aria-hidden="true" />
            New room
          </Button>
        }
      />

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

      {!hotelsQuery.isLoading && hotels.length === 0 ? (
        <EmptyState
          title="No hotels available"
          description="Create a hotel before adding rooms."
        />
      ) : null}

      <section className="rounded-md border border-[#dbe3e6] bg-white p-4 shadow-sm">
        <label className="block max-w-sm space-y-2">
          <span className="text-sm font-medium text-[#34434c]">Filter by hotel</span>
          <select
            className="h-10 w-full rounded-md border border-[#cbd5d9] bg-white px-3 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15"
            disabled={hotelsQuery.isLoading}
            onChange={(event) => {
              const nextHotelId = Number(event.target.value);
              setSelectedHotelId(nextHotelId > 0 ? nextHotelId : undefined);
            }}
            value={selectedHotelId ?? 0}
          >
            <option value={0}>All hotels</option>
            {hotels.map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      {isShowingForm ? (
        <RoomForm
          defaultHotelId={editingRoom ? undefined : selectedHotelId}
          hotels={hotels}
          isSubmitting={isSubmitting}
          onCancel={closeForm}
          onSubmit={handleSubmit}
          room={editingRoom}
        />
      ) : null}

      {loadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{loadError}</p>
          <Button
            className="mt-3"
            onClick={() => void roomsQuery.refetch()}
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
                <th className="px-4 py-3 font-medium">Room</th>
                <th className="px-4 py-3 font-medium">Hotel</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Capacity</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Available</th>
                <th className="px-4 py-3 font-medium">Version</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roomsQuery.isLoading ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={8}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading rooms
                    </span>
                  </td>
                </tr>
              ) : null}

              {!roomsQuery.isLoading && rooms.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-[#667782]" colSpan={8}>
                    No rooms found.
                  </td>
                </tr>
              ) : null}

              {rooms.map((room) => (
                <tr className="border-t border-[#edf1f2]" key={room.id}>
                  <td className="px-4 py-3 font-medium text-[#172026]">{room.roomNumber}</td>
                  <td className="px-4 py-3 text-[#52616b]">{room.hotelName}</td>
                  <td className="px-4 py-3 text-[#52616b]">{formatRoomType(room.type)}</td>
                  <td className="px-4 py-3 text-[#52616b]">{room.capacity}</td>
                  <td className="px-4 py-3 text-[#52616b]">
                    {currencyFormatter.format(room.pricePerNight)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={room.available ? "success" : "neutral"}>
                      {room.available ? "Available" : "Unavailable"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[#667782]">{room.version}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        className="px-3"
                        onClick={() => {
                          setEditingRoom(room);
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
                        disabled={deleteRoomMutation.isPending}
                        onClick={() => void handleDelete(room)}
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

      {!roomsQuery.isLoading && rooms.length === 0 ? (
        <EmptyState
          title="No rooms loaded"
          description="Create rooms after at least one hotel exists."
          action={
            hotels.length > 0 ? (
              <Button onClick={openCreateForm}>
                <Plus size={17} aria-hidden="true" />
                New room
              </Button>
            ) : null
          }
        />
      ) : null}
    </div>
  );
}
