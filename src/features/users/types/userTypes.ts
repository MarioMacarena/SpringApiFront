export const roles = ["USER", "ADMIN"] as const;

export type Role = (typeof roles)[number];

export type User = {
  id: number;
  email: string;
  enabled: boolean;
  roles: Role[];
};

export type UpdateUserRolesPayload = {
  roles: Role[];
};
