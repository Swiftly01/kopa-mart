import type { IconType } from "react-icons";
import { ICON_PACK_BY_ID, type IconPackId } from "./packs";
import type { IconGroup } from "./types";

export interface LoadedIconPack {
  id: IconPackId;
  label: string;
  namePrefix: string;
  groups: IconGroup[];
  // every icon of the pack by export name, for direct lookups
  icons: Record<string, IconType>;
}

const loadedPacks = new Map<IconPackId, LoadedIconPack>();
const pendingPacks = new Map<IconPackId, Promise<LoadedIconPack>>();

// sync read for packs that already finished downloading
export const getLoadedIconPack = (id: IconPackId) => loadedPacks.get(id);

// downloads a pack once, later calls reuse the result or the request in flight
export function loadIconPack(id: IconPackId): Promise<LoadedIconPack> {
  const loaded = loadedPacks.get(id);
  if (loaded) return Promise.resolve(loaded);

  const pending = pendingPacks.get(id);
  if (pending) return pending;

  const meta = ICON_PACK_BY_ID[id];

  const request = meta
    .load()
    .then(({ default: groups }) => {
      const pack: LoadedIconPack = {
        id,
        label: meta.label,
        namePrefix: meta.namePrefix,
        groups,
        icons: Object.assign({}, ...groups.map((group) => group.icons)),
      };
      loadedPacks.set(id, pack);
      return pack;
    })
    .finally(() => pendingPacks.delete(id));

  pendingPacks.set(id, request);
  return request;
}
