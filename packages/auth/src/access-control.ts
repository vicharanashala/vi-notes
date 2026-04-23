import { type AccessControl, createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  adminDashboard: ["view", "refetch"],
} as const;

export const ac: AccessControl = createAccessControl(statement);

const user = ac.newRole({
  adminDashboard: [],
});

const moderator = ac.newRole({
  user: ["list", "get", "ban"],
  adminDashboard: ["view"],
});

const admin = ac.newRole({
  ...adminAc.statements,
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
    "get",
    "update",
  ],
  adminDashboard: ["view", "refetch"],
});

const superadmin = ac.newRole({
  ...adminAc.statements,
  adminDashboard: ["view", "refetch"],
});

export const roles = {
  user,
  admin,
  moderator,
  superadmin,
} as const;
