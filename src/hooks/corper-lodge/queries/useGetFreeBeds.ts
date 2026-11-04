import { useQuery } from "@tanstack/react-query";
import { CorperLodgeService } from "@/services/family-house/corperLodgeService";
import type { Wing } from "@/types/familyHouse";
import { corperLodgeKeys } from "../corperLodgeKeys";

// free beds in the wing of the chosen gender
export default function useGetFreeBeds(lodgeId: string | undefined, gender: Wing, enabled = true) {
  return useQuery({
    queryKey: corperLodgeKeys.freeBeds(lodgeId ?? "", gender),
    queryFn: () => CorperLodgeService.getFreeBeds(lodgeId as string, gender),
    enabled: enabled && Boolean(lodgeId),
  });
}
