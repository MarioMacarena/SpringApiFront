import { LoaderCircle, Save, X } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { categorySchema, type CategoryFormValues } from "@/features/categories/schemas/categorySchemas";
import type { Category } from "@/features/categories/types/categoryTypes";
import { Button } from "@/shared/components/ui/button";
import { getApiErrorMessage } from "@/shared/api/errors";
import { Input } from "@/shared/components/ui/input";

type CategoryFormProps = {
  category: Category | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
};

type CategoryFormErrors = Partial<Record<keyof CategoryFormValues, string>>;

const emptyValues: CategoryFormValues = {
  name: "",
};

function getValidationErrors(values: CategoryFormValues) {
  const parsedValues = categorySchema.safeParse(values);

  if (parsedValues.success) {
    return { data: parsedValues.data, errors: {} };
  }

  const errors: CategoryFormErrors = {};

  for (const issue of parsedValues.error.issues) {
    const field = issue.path[0];

    if (field === "name" && !errors.name) {
      errors.name = issue.message;
    }
  }

  return { data: null, errors };
}

export function CategoryForm({
  category,
  isSubmitting,
  onCancel,
  onSubmit,
}: CategoryFormProps) {
  const [values, setValues] = useState<CategoryFormValues>(emptyValues);
  const [errors, setErrors] = useState<CategoryFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setValues(category ? { name: category.name } : emptyValues);
    setErrors({});
    setFormError(null);
  }, [category]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setValues({ name: event.target.value });
    setErrors({});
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
      const message = getApiErrorMessage(error, "Unable to save category.");
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <section className="rounded-md border border-[#dbe3e6] bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#172026]">
          {category ? "Edit category" : "New category"}
        </h2>
        <p className="mt-1 text-sm text-[#667782]">
          Categories group hotels for catalog filtering and room setup.
        </p>
      </div>

      <form className="grid gap-4 md:grid-cols-[1fr_auto]" onSubmit={handleSubmit} noValidate>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-[#34434c]">Name</span>
          <Input
            aria-describedby={errors.name ? "category-name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="off"
            name="name"
            onChange={handleChange}
            value={values.name}
          />
          {errors.name ? (
            <p className="text-xs font-medium text-[#b3261e]" id="category-name-error">
              {errors.name}
            </p>
          ) : null}
        </label>

        <div className="flex flex-col gap-2 sm:flex-row md:items-end">
          <Button className="w-full sm:w-auto" disabled={isSubmitting} type="submit">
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

        {formError ? (
          <p className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] px-3 py-2 text-sm font-medium text-[#8f1f18] md:col-span-2">
            {formError}
          </p>
        ) : null}
      </form>
    </section>
  );
}
