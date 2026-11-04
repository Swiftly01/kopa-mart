import { useOutletContext } from "react-router-dom";
import type { Lodge, LodgeMeta } from "@/types/familyHouse";

// what LodgeLayout hands to every lodge page through <Outlet context>
export interface LodgeContext {
  lodge: Lodge;
  meta: LodgeMeta | undefined;
}

export default function useLodgeContext() {
  return useOutletContext<LodgeContext>();
}
