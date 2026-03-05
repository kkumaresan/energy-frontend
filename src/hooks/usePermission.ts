import { useAuthStore } from "../store/authStore.ts";
import type { Role } from "../types/index.ts";

const ROLE_RANK: Record<Role, number> = {
  viewer: 0,
  operator: 1,
  plant_manager: 2,
  admin: 3,
};

export function usePermission() {
  const user = useAuthStore((s) => s.user);

  function hasRole(minRole: Role): boolean {
    if (!user) return false;
    return ROLE_RANK[user.role] >= ROLE_RANK[minRole];
  }

  return { hasRole, role: user?.role ?? null };
}
