import { AdminUserService } from "@/services/adminUserService";
import type { UserRoleEnum } from "@/types/user";
import { useQuery } from "@tanstack/react-query";

export default function useSearchAdminUsers(
  search: string,
  enabled = true,
  role?: UserRoleEnum,
) {
  return useQuery({
    queryKey: ["admin", "users", "search", search, role ?? "any"],
    queryFn: () => AdminUserService.searchUsers(search, 10, role),
    enabled,
    staleTime: 60 * 1000,
  });
}
