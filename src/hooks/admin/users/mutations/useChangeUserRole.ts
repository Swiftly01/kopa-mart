import { AdminUserService } from "@/services/adminUserService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminUserKeys } from "../adminUserkeys";
import { adminFamilyHouseKeys } from "@/hooks/admin/family-houses/adminFamilyHouseKeys";
import { User } from "@/types/user";

export type ChangeableRole =
  | "buyer"
  | "admin"
  | "superadmin"
  | "family_house_admin";

export const useChangeUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      newRole,
      familyHouseId,
    }: {
      userId: string;
      newRole: ChangeableRole;
      // required when newRole is family_house_admin, ignored otherwise
      familyHouseId?: string;
    }): Promise<User> => {
      return AdminUserService.changeUserRole(userId, newRole, familyHouseId);
    },

    onSuccess: (updatedUser, { userId }) => {
      queryClient.setQueryData(adminUserKeys.byId(userId), updatedUser);

      queryClient.invalidateQueries({
        queryKey: adminUserKeys.all,
      });
      // becoming (or ceasing to be) a house admin moves a house's admin
      queryClient.invalidateQueries({
        queryKey: adminFamilyHouseKeys.all,
      });
    },
  });
};
