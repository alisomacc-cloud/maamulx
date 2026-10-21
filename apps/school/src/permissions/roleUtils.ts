import { UserRole } from "./rolePermissions";

export const normalizeRole = (
  roleName?: string | null
): UserRole | null => {
  if (!roleName) return null;

  const role = roleName
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  switch (role) {
    // OWNER
    case "owner":
    case "school owner":
      return "owner";

    // MANAGER
    case "manager":
    case "school manager":
      return "manager";

    // REGISTRAR
    case "registrar":
    case "school registrar":
    case "register":
      return "registrar";

    // CASHIER
    case "cashier":
    case "school cashier":
      return "cashier";

    // TEACHER
    case "teacher":
    case "school teacher":
      return "teacher";

    default:
      return null;
  }
};