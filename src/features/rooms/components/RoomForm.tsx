import { LoaderCircle, Save, X } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { Hotel } from "@/features/hotels/types/hotelTypes";
import { roomSchema, type RoomFormValues } from "@/features/rooms/schemas/roomSchemas";
import type { Room } from "@/features/rooms/types/roomTypes";
import { roomTypes } from "@/features/rooms/types/roomTypes";
import { getApiErrorMessage } from "@/shared/api/errors";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";

type RoomFormProps = {
  defaultHotelId?: number;
  hotels: Hotel[];
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (values: RoomFormValues) => Promise<void>;
  room: Room | null;
};

type RoomFormErrors = Partial<Record<keyof RoomFormValues, string>>;

function getEmptyValues(defaultHotelId = 0): RoomFormValues {
  return {
    hotelId: defaultHotelId,
    roomNumber: "",
    type: "SINGLE",
    pricePerNight: 1,
    capacity: 1,
    available: true,
  };
}

function getRoomValues(room: Room | null, defaultHotelId = 0): RoomFormValues {
  if (!room) {
    return getEmptyValues(defaultHotelId);
  }

  return {
    hotelId: room.hotelId,
    roomNumber: room.roomNumber,
    type: room.type,
    pricePerNight: room.pricePerNight,
    capacity: room.capacity,
    available: room.available,
  };
}

function getValidationErrors(values: RoomFormValues) {
  const parsedValues = roomSchema.safeParse(values);

  if (parsedValues.success) {
    return { data: parsedValues.data, errors: {} };
  }

  const errors: RoomFormErrors = {};

  for (const issue of parsedValues.error.issues) {
    const field = issue.path[0] as keyof RoomFormValues | undefined;

    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { data: null, errors };
}

function formatRoomType(type: string) {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

export function RoomForm({
  defaultHotelId,
  hotels,
  isSubmitting,
  onCancel,
  onSubmit,
  room,
}: RoomFormProps) {
  const [values, setValues] = useState<RoomFormValues>(() =>
    getRoomValues(room, defaultHotelId),
  );
  const [errors, setErrors] = useState<RoomFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setValues(getRoomValues(room, defaultHotelId));
    setErrors({});
    setFormError(null);
  }, [defaultHotelId, room]);

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const field = event.target.name as keyof RoomFormValues;
    let value: string | number | boolean = event.target.value;

    if (event.target instanceof HTMLInputElement && event.target.type === "checkbox") {
      value = event.target.checked;
    } else if (field === "hotelId" || field === "pricePerNight" || field === "capacity") {
      value = Number(event.target.value);
    }

    setValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
    }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validation = getValidationErrors(values);

    if (!validation.data) {
      setErrors(validation.errors);
      return;
    }

    try {
      await onSubmit(validation.data);
    } catch (error) {
      setFormError(getApiErrorMessage(error, "Unable to save room."));
    }
  }

  return (
    <section className="rounded-md border border-[#dbe3e6] bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-[#172026]">
          {room ? "Edit room" : "New room"}
        </h2>
        <p className="mt-1 text-sm text-[#667782]">
          Rooms belong to a hotel and use optimistic versioning when edited.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Hotel</span>
            <Select
              aria-describedby={errors.hotelId ? "room-hotel-error" : undefined}
              aria-invalid={Boolean(errors.hotelId)}
              disabled={hotels.length === 0}
              name="hotelId"
              onChange={handleChange}
              value={values.hotelId}
            >
              <option value={0}>Select hotel</option>
              {hotels.map((hotel) => (
                <option key={hotel.id} value={hotel.id}>
                  {hotel.name}
                </option>
              ))}
            </Select>
            {errors.hotelId ? (
              <p className="text-xs font-medium text-[#b3261e]" id="room-hotel-error">
                {errors.hotelId}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Room number</span>
            <Input
              aria-describedby={errors.roomNumber ? "room-number-error" : undefined}
              aria-invalid={Boolean(errors.roomNumber)}
              autoComplete="off"
              name="roomNumber"
              onChange={handleChange}
              value={values.roomNumber}
            />
            {errors.roomNumber ? (
              <p className="text-xs font-medium text-[#b3261e]" id="room-number-error">
                {errors.roomNumber}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Type</span>
            <Select
              aria-describedby={errors.type ? "room-type-error" : undefined}
              aria-invalid={Boolean(errors.type)}
              name="type"
              onChange={handleChange}
              value={values.type}
            >
              {roomTypes.map((type) => (
                <option key={type} value={type}>
                  {formatRoomType(type)}
                </option>
              ))}
            </Select>
            {errors.type ? (
              <p className="text-xs font-medium text-[#b3261e]" id="room-type-error">
                {errors.type}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Price per night</span>
            <Input
              aria-describedby={errors.pricePerNight ? "room-price-error" : undefined}
              aria-invalid={Boolean(errors.pricePerNight)}
              min="0.01"
              name="pricePerNight"
              onChange={handleChange}
              step="0.01"
              type="number"
              value={values.pricePerNight}
            />
            {errors.pricePerNight ? (
              <p className="text-xs font-medium text-[#b3261e]" id="room-price-error">
                {errors.pricePerNight}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Capacity</span>
            <Input
              aria-describedby={errors.capacity ? "room-capacity-error" : undefined}
              aria-invalid={Boolean(errors.capacity)}
              min={1}
              name="capacity"
              onChange={handleChange}
              type="number"
              value={values.capacity}
            />
            {errors.capacity ? (
              <p className="text-xs font-medium text-[#b3261e]" id="room-capacity-error">
                {errors.capacity}
              </p>
            ) : null}
          </label>
        </div>

        <label className="flex items-center gap-3 text-sm font-medium text-[#34434c]">
          <Checkbox
            checked={values.available}
            name="available"
            onChange={handleChange}
          />
          Available for booking
        </label>

        {formError ? (
          <p className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] px-3 py-2 text-sm font-medium text-[#8f1f18]">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button disabled={isSubmitting || hotels.length === 0} type="submit">
            {isSubmitting ? (
              <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
            ) : (
              <Save size={17} aria-hidden="true" />
            )}
            Save
          </Button>
          <Button disabled={isSubmitting} onClick={onCancel} type="button" variant="secondary">
            <X size={17} aria-hidden="true" />
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
