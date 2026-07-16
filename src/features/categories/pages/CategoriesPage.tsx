import { ResourceShell } from "@/shared/components/ResourceShell";

export function CategoriesPage() {
  return (
    <ResourceShell
      title="Categories"
      description="Maintain the category list used by hotels."
      emptyTitle="No categories loaded"
      emptyDescription="Category data will be connected to /api/categories in the catalog phase."
      columns={["Name", "Actions"]}
    />
  );
}
