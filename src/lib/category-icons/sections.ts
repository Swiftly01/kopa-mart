import { ICON_SEARCH_LIMIT } from "./constants";
import { humanizeIconName } from "./iconName";
import { buildIconValue } from "./iconValue";
import type { LoadedIconPack } from "./packLoader";
import type { IconEntry, IconGroup, IconSection } from "./types";

const toEntries = (pack: LoadedIconPack, group: IconGroup): IconEntry[] =>
  Object.entries(group.icons).map(([name, Icon]) => ({
    value: buildIconValue(pack.id, name),
    label: humanizeIconName(name, pack.namePrefix),
    Icon,
  }));

// browsing view: one section per topic of a single pack
export const buildPackSections = (pack: LoadedIconPack): IconSection[] =>
  pack.groups.map((group) => ({
    title: group.label,
    entries: toEntries(pack, group),
  }));

// search view: one section per pack, every word must match the icon name or its topic
export function searchPacks(
  packs: LoadedIconPack[],
  query: string,
  limit = ICON_SEARCH_LIMIT,
): IconSection[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const sections: IconSection[] = [];
  let remaining = limit;

  for (const pack of packs) {
    const matches = pack.groups.flatMap((group) =>
      toEntries(pack, group).filter((entry) => {
        const haystack = `${entry.label} ${group.label}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      }),
    );

    const entries = matches.slice(0, remaining);
    remaining -= entries.length;

    if (entries.length > 0) sections.push({ title: pack.label, entries });
    if (remaining <= 0) break;
  }

  return sections;
}
