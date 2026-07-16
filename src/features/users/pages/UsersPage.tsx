import { ResourceShell } from "@/shared/components/ResourceShell";

export function UsersPage() {
  return (
    <ResourceShell
      title="Users"
      description="Inspect users and manage roles."
      emptyTitle="No users loaded"
      emptyDescription="User management will be connected to /api/users in the admin phase."
      columns={["Email", "Roles", "Enabled", "Actions"]}
    />
  );
}
