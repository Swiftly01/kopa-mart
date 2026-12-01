import { parseCategoryIcon } from "./iconValue";
import { ICON_PACK_BY_ID } from "./packs";

// "FaMapLocationDot" with prefix "Fa" becomes "Map Location Dot"
export const humanizeIconName = (name: string, prefix = "") =>
  (name.startsWith(prefix) ? name.slice(prefix.length) : name)
    .replace(/([a-z])([A-Z0-9])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");

// short readable text for the picker button, null when nothing is chosen
export function getCategoryIconLabel(value?: string | null): string | null {
  const parsed = parseCategoryIcon(value);

  switch (parsed.kind) {
    case "icon":
      return humanizeIconName(
        parsed.name,
        ICON_PACK_BY_ID[parsed.packId].namePrefix,
      );
    case "image":
      return "Custom image";
    case "text":
      return parsed.text;
    default:
      return null;
  }
}
