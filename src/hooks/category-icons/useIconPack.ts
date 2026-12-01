import { useEffect, useState } from "react";
import {
  getLoadedIconPack,
  loadIconPack,
  type IconPackId,
  type LoadedIconPack,
} from "@/lib/category-icons";

// loads one icon pack on demand, pass undefined to skip loading
export function useIconPack(packId?: IconPackId) {
  const [pack, setPack] = useState<LoadedIconPack | undefined>(() =>
    packId ? getLoadedIconPack(packId) : undefined,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!packId) return;

    const cached = getLoadedIconPack(packId);
    if (cached) {
      setPack(cached);
      return;
    }

    let active = true;
    setFailed(false);

    loadIconPack(packId)
      .then((loaded) => {
        if (active) setPack(loaded);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [packId]);

  // ignore a pack left over from a previous packId
  const current = pack?.id === packId ? pack : undefined;

  return {
    pack: current,
    isLoading: !!packId && !current && !failed,
    isError: failed,
  };
}
