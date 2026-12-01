import type { IconPackMeta } from "../types";

// to add a library: create its pack file next to this one, then add one line here
export const ICON_PACKS = [
  {
    id: "fa6",
    label: "Font Awesome",
    namePrefix: "Fa",
    load: () => import("./fontAwesome"),
  },
  {
    id: "md",
    label: "Material",
    namePrefix: "Md",
    load: () => import("./material"),
  },
  {
    id: "tb",
    label: "Tabler",
    namePrefix: "Tb",
    load: () => import("./tabler"),
  },
  {
    id: "pi",
    label: "Phosphor",
    namePrefix: "Pi",
    load: () => import("./phosphor"),
  },
  {
    id: "lu",
    label: "Lucide",
    namePrefix: "Lu",
    load: () => import("./lucide"),
  },
] as const satisfies readonly IconPackMeta[];

export type IconPackId = (typeof ICON_PACKS)[number]["id"];

export const ICON_PACK_BY_ID = Object.fromEntries(
  ICON_PACKS.map((pack) => [pack.id, pack]),
) as Record<IconPackId, IconPackMeta>;

export const isIconPackId = (value: string): value is IconPackId =>
  value in ICON_PACK_BY_ID;
