import { useQuery } from "@tanstack/react-query";
import { CorperLodgeService } from "@/services/family-house/corperLodgeService";
import { corperLodgeKeys } from "../corperLodgeKeys";

// one published lodge: overview, rules, photos, pickup trips
export default function useGetLodgeDetail(lodgeId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: corperLodgeKeys.lodge(lodgeId ?? ""),
    queryFn: () => CorperLodgeService.getLodge(lodgeId as string),
    enabled: enabled && Boolean(lodgeId),
    retry: false,
  });
}
