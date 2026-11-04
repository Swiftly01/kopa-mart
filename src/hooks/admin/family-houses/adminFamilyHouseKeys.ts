import type { AdminFamilyHouseListParams } from "@/types/familyHouseAdmin";

// everything the super admin reads about houses; invalidating `all` refreshes
// the list, the counts and every open detail together
export const adminFamilyHouseKeys = {
  all: ["admin", "family-houses"] as const,
  list: (params?: AdminFamilyHouseListParams) =>
    [...adminFamilyHouseKeys.all, "list", params ?? {}] as const,
  stats: () => [...adminFamilyHouseKeys.all, "stats"] as const,
  detail: (houseId: string) =>
    [...adminFamilyHouseKeys.all, "detail", houseId] as const,
};
