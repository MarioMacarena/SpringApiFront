import { LoaderCircle, Save, X } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { hotelSchema, type HotelFormValues } from "@/features/hotels/schemas/hotelSchemas";
import type { Hotel } from "@/features/hotels/types/hotelTypes";
import type { Category } from "@/features/categories/types/categoryTypes";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { getApiErrorMessage } from "@/shared/api/errors";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";

type HotelFormProps = {
  categories: Category[];
  hotel: Hotel | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (values: HotelFormValues) => Promise<void>;
};

type HotelFormErrors = Partial<Record<keyof HotelFormValues, string>>;

const emptyValues: HotelFormValues = {
  name: "",
  description: "",
  address: "",
  city: "",
  country: "",
  stars: 3,
  active: true,
  categoryId: 0,
};

function getHotelValues(hotel: Hotel | null): HotelFormValues {
  if (!hotel) {
    return emptyValues;
  }

  return {
    name: hotel.name,
    description: hotel.description,
    address: hotel.address ?? "",
    city: hotel.city ?? "",
    country: hotel.country ?? "",
    stars: hotel.stars,
    active: hotel.active,
    categoryId: hotel.categoryId,
  };
}

function getValidationErrors(values: HotelFormValues) {
  const parsedValues = hotelSchema.safeParse(values);

  if (parsedValues.success) {
    return { data: parsedValues.data, errors: {} };
  }

  const errors: HotelFormErrors = {};

  for (const issue of parsedValues.error.issues) {
    const field = issue.path[0] as keyof HotelFormValues | undefined;

    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { data: null, errors };
}

export function HotelForm({
  categories,
  hotel,
  isSubmitting,
  onCancel,
  onSubmit,
}: HotelFormProps) {
  const [values, setValues] = useState<HotelFormValues>(() => getHotelValues(hotel));
  const [errors, setErrors] = useState<HotelFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setValues(getHotelValues(hotel));
    setErrors({});
    setFormError(null);
  }, [hotel]);

  function handleFieldChange<Field extends keyof HotelFormValues>(
    field: Field,
    value: HotelFormValues[Field],
  ) {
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

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.target.name as keyof HotelFormValues;
    let value: string | number = event.target.value;

    if (field === "stars") {
      value = Number(event.target.value);
    }

    handleFieldChange(field, value as HotelFormValues[typeof field]);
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
      const message = getApiErrorMessage(error, "Unable to save hotel.");
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <section className="rounded-md border border-[#dbe3e6] bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-[#172026]">
          {hotel ? "Edit hotel" : "New hotel"}
        </h2>
        <p className="mt-1 text-sm text-[#667782]">
          Hotel changes use the backend version field to prevent stale updates.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Name</span>
            <Input
              aria-describedby={errors.name ? "hotel-name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
              autoComplete="off"
              name="name"
              onChange={handleChange}
              value={values.name}
            />
            {errors.name ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-name-error">
                {errors.name}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Category</span>
            <Select
              disabled={categories.length === 0}
              onValueChange={(value) => handleFieldChange("categoryId", Number(value))}
              value={String(values.categoryId)}
            >
              <SelectTrigger
                aria-describedby={errors.categoryId ? "hotel-category-error" : undefined}
                aria-invalid={Boolean(errors.categoryId)}
                className="w-full"
              >
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Select category</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-category-error">
                {errors.categoryId}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2 lg:col-span-2">
            <span className="text-sm font-medium text-[#34434c]">Description</span>
            <Textarea
              aria-describedby={errors.description ? "hotel-description-error" : undefined}
              aria-invalid={Boolean(errors.description)}
              name="description"
              onChange={handleChange}
              value={values.description}
            />
            {errors.description ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-description-error">
                {errors.description}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Address</span>
            <Input
              aria-describedby={errors.address ? "hotel-address-error" : undefined}
              aria-invalid={Boolean(errors.address)}
              name="address"
              onChange={handleChange}
              value={values.address}
            />
            {errors.address ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-address-error">
                {errors.address}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">City</span>
            <Input
              aria-describedby={errors.city ? "hotel-city-error" : undefined}
              aria-invalid={Boolean(errors.city)}
              name="city"
              onChange={handleChange}
              value={values.city}
            />
            {errors.city ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-city-error">
                {errors.city}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Country</span>
            <Input
              aria-describedby={errors.country ? "hotel-country-error" : undefined}
              aria-invalid={Boolean(errors.country)}
              name="country"
              onChange={handleChange}
              value={values.country}
            />
            {errors.country ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-country-error">
                {errors.country}
              </p>
            ) : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Stars</span>
            <Input
              aria-describedby={errors.stars ? "hotel-stars-error" : undefined}
              aria-invalid={Boolean(errors.stars)}
              max={5}
              min={1}
              name="stars"
              onChange={handleChange}
              type="number"
              value={values.stars}
            />
            {errors.stars ? (
              <p className="text-xs font-medium text-[#b3261e]" id="hotel-stars-error">
                {errors.stars}
              </p>
            ) : null}
          </label>
        </div>

        <label className="flex items-center gap-3 text-sm font-medium text-[#34434c]">
          <Checkbox
            checked={values.active}
            onCheckedChange={(checked) => handleFieldChange("active", checked === true)}
          />
          Active hotel
        </label>

        {formError ? (
          <p className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] px-3 py-2 text-sm font-medium text-[#8f1f18]">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            className="w-full sm:w-auto"
            disabled={isSubmitting || categories.length === 0}
            type="submit"
          >
            {isSubmitting ? (
              <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
            ) : (
              <Save size={17} aria-hidden="true" />
            )}
            Save
          </Button>
          <Button
            className="w-full sm:w-auto"
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
            variant="secondary"
          >
            <X size={17} aria-hidden="true" />
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
