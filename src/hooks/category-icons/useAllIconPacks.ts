import { useEffect, useState } from "react";
import {
  ICON_PACKS,
  loadIconPack,
  type LoadedIconPack,
} from "@/lib/category-icons";

// loads every icon pack for cross-library search, pass false to skip loading
export function useAllIconPacks(enabled: boolean) {
  const [packs, setPacks] = useState<LoadedIconPack[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    setIsLoading(true);

    // a pack that fails to download is skipped instead of breaking the search
    Promise.allSettled(ICON_PACKS.map((pack) => loadIconPack(pack.id))).then(
      (results) => {
        if (!active) return;
        setPacks(
          results.flatMap((result) =>
            result.status === "fulfilled" ? [result.value] : [],
          ),
        );
        setIsLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [enabled]);

  return { packs, isLoading };
}
