import type { ApplicationListParams } from "@/types/familyHouseApplication";

// the super admin's review queue, counts and detail
export const applicationKeys = {
  all: ["family-house-applications"] as const,
  queueAll: () => [...applicationKeys.all, "queue"] as const,
  queue: (params?: ApplicationListParams) =>
    [...applicationKeys.queueAll(), params ?? {}] as const,
  stats: () => [...applicationKeys.all, "stats"] as const,
  detail: (applicationId: string) =>
    [...applicationKeys.all, "detail", applicationId] as const,
};
