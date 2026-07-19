import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, LoaderCircle, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { categoriesApi, categoryKeys } from "@/features/categories/api/categoriesApi";
import { CategoryForm } from "@/features/categories/components/CategoryForm";
import type { Category } from "@/features/categories/types/categoryTypes";
import type { CategoryFormValues } from "@/features/categories/schemas/categorySchemas";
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

export function CategoriesPage() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { confirm, confirmDialog } = useConfirmDialog();

  const categoriesQuery = useQuery({
    queryKey: categoryKeys.lists(),
    queryFn: categoriesApi.list,
  });

  const createCategoryMutation = useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: CategoryFormValues }) =>
      categoriesApi.update(id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });

  const categories = categoriesQuery.data ?? [];
  const isSubmitting = createCategoryMutation.isPending || updateCategoryMutation.isPending;
  const isShowingForm = isFormOpen || Boolean(editingCategory);
  const loadError = categoriesQuery.isError
    ? getApiErrorMessage(categoriesQuery.error, "Unable to load categories.")
    : null;

  function openCreateForm() {
    setEditingCategory(null);
    setIsFormOpen(true);
    setActionError(null);
  }

  function closeForm() {
    setEditingCategory(null);
    setIsFormOpen(false);
  }

  async function handleSubmit(values: CategoryFormValues) {
    if (editingCategory) {
      await updateCategoryMutation.mutateAsync({ id: editingCategory.id, values });
      toast.success("Category updated");
    } else {
      await createCategoryMutation.mutateAsync(values);
      toast.success("Category created");
    }

    closeForm();
  }

  async function handleDelete(category: Category) {
    const confirmed = await confirm({
      confirmLabel: "Delete",
      description: `This will permanently delete "${category.name}" from the catalog.`,
      title: "Delete category",
    });

    if (!confirmed) {
      return;
    }

    setActionError(null);

    try {
      await deleteCategoryMutation.mutateAsync(category.id);
      toast.success("Category deleted");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to delete category.");
      setActionError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Maintain the category list used by hotels."
        actions={
          <Button onClick={openCreateForm}>
            <Plus size={17} aria-hidden="true" />
            New category
          </Button>
        }
      />

      {isShowingForm ? (
        <CategoryForm
          category={editingCategory}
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
            onClick={() => void categoriesQuery.refetch()}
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
        <Table className="min-w-[520px]">
            <TableHeader>
              <TableRow className="border-t-0">
                <TableHead>Name</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categoriesQuery.isLoading ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={2}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading categories
                    </span>
                  </TableCell>
                </TableRow>
              ) : null}

              {!categoriesQuery.isLoading && categories.length === 0 ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={2}>
                    No categories found.
                  </TableCell>
                </TableRow>
              ) : null}

              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium text-[#172026]">{category.name}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        className="px-3"
                        onClick={() => {
                          setEditingCategory(category);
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
                        disabled={deleteCategoryMutation.isPending}
                        onClick={() => void handleDelete(category)}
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

      {!categoriesQuery.isLoading && categories.length === 0 ? (
        <EmptyState
          title="No categories loaded"
          description="Create a category before adding hotels to the catalog."
          action={
            <Button onClick={openCreateForm}>
              <Plus size={17} aria-hidden="true" />
              New category
            </Button>
          }
        />
      ) : null}

      {confirmDialog}
    </div>
  );
}
