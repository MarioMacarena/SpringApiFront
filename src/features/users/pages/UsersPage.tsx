import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, RefreshCw, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { usersApi, userKeys } from "@/features/users/api/usersApi";
import type { Role, User } from "@/features/users/types/userTypes";
import { roles } from "@/features/users/types/userTypes";
import { getApiErrorMessage } from "@/shared/api/errors";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

function getRoleBadgeClass(role: Role) {
  return role === "ADMIN"
    ? "bg-[#fff3d6] text-[#7a5400]"
    : "bg-[#edf1f2] text-[#52616b]";
}

function getRoleIcon(role: Role) {
  return role === "ADMIN" ? ShieldCheck : UserRound;
}

function toggleRole(currentRoles: Role[], role: Role) {
  if (currentRoles.includes(role)) {
    return currentRoles.filter((currentRole) => currentRole !== role);
  }

  return [...currentRoles, role];
}

export function UsersPage() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const usersQuery = useQuery({
    queryKey: userKeys.lists(),
    queryFn: usersApi.list,
  });

  const updateRolesMutation = useMutation({
    mutationFn: ({ id, nextRoles }: { id: number; nextRoles: Role[] }) =>
      usersApi.updateRoles(id, { roles: nextRoles }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onSettled: () => {
      setUpdatingUserId(null);
    },
  });

  const users = usersQuery.data ?? [];
  const loadError = usersQuery.isError
    ? getApiErrorMessage(usersQuery.error, "Unable to load users.")
    : null;

  async function handleToggleRole(user: User, role: Role) {
    const nextRoles = toggleRole(user.roles, role);

    if (nextRoles.length === 0) {
      const message = "At least one role is required.";
      setActionError(message);
      toast.error(message);
      return;
    }

    setActionError(null);
    setUpdatingUserId(user.id);

    try {
      await updateRolesMutation.mutateAsync({ id: user.id, nextRoles });
      toast.success("User roles updated");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to update user roles.");
      setActionError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Inspect users and manage roles." />

      {loadError ? (
        <section className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] p-4 text-sm text-[#8f1f18]">
          <p className="font-medium">{loadError}</p>
          <Button
            className="mt-3"
            onClick={() => void usersQuery.refetch()}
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
        <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow className="border-t-0">
                <TableHead>Email</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Enabled</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersQuery.isLoading ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={4}>
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                      Loading users
                    </span>
                  </TableCell>
                </TableRow>
              ) : null}

              {!usersQuery.isLoading && users.length === 0 ? (
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={4}>
                    No users found.
                  </TableCell>
                </TableRow>
              ) : null}

              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <p className="font-medium text-[#172026]">{user.email}</p>
                    <p className="mt-1 text-xs text-[#667782]">User #{user.id}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {user.roles.map((role) => (
                        <Badge className={getRoleBadgeClass(role)} key={role}>
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={user.enabled ? "bg-[#dff3ea] text-[#176348]" : "bg-[#fde2df] text-[#8f1f18]"}>
                      {user.enabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-2">
                      {roles.map((role) => {
                        const Icon = getRoleIcon(role);
                        const hasRole = user.roles.includes(role);
                        const isOnlyRole = hasRole && user.roles.length === 1;
                        const isUpdating = updatingUserId === user.id;

                        return (
                          <Button
                            className="px-3"
                            disabled={isOnlyRole || isUpdating}
                            key={role}
                            onClick={() => void handleToggleRole(user, role)}
                            type="button"
                            variant={hasRole ? "secondary" : "ghost"}
                          >
                            {isUpdating ? (
                              <LoaderCircle className="animate-spin" size={16} aria-hidden="true" />
                            ) : (
                              <Icon size={16} aria-hidden="true" />
                            )}
                            {hasRole ? `Remove ${role}` : `Add ${role}`}
                          </Button>
                        );
                      })}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </section>

      {!usersQuery.isLoading && users.length === 0 ? (
        <EmptyState
          title="No users loaded"
          description="Registered users will appear here when the API returns data."
        />
      ) : null}
    </div>
  );
}
