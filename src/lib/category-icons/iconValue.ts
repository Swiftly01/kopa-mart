import { LEGACY_ICON_PACK_ID } from "./constants";
import { isIconPackId, type IconPackId } from "./packs";

// stored formats: "fa6:FaCar" (library icon), "image:https://..." (picture), or an old bare key / emoji
const VALUE_SEPARATOR = ":";
const IMAGE_PREFIX = "image";
const BARE_KEY_PATTERN = /^[A-Za-z][A-Za-z0-9]*$/;
const WEB_URL_PATTERN = /^https?:\/\//i;

export type ParsedCategoryIcon =
  | { kind: "icon"; packId: IconPackId; name: string }
  | { kind: "image"; url: string }
  | { kind: "text"; text: string }
  | { kind: "empty" };

export const buildIconValue = (packId: IconPackId, name: string) =>
  `${packId}${VALUE_SEPARATOR}${name}`;

export const buildImageValue = (url: string) =>
  `${IMAGE_PREFIX}${VALUE_SEPARATOR}${url}`;

export function parseCategoryIcon(value?: string | null): ParsedCategoryIcon {
  const raw = value?.trim();
  if (!raw) return { kind: "empty" };

  const separatorIndex = raw.indexOf(VALUE_SEPARATOR);

  // no prefix means a value saved before libraries existed
  if (separatorIndex === -1) {
    return BARE_KEY_PATTERN.test(raw)
      ? { kind: "icon", packId: LEGACY_ICON_PACK_ID, name: raw }
      : { kind: "text", text: raw };
  }

  const prefix = raw.slice(0, separatorIndex);
  const rest = raw.slice(separatorIndex + 1);

  if (prefix === IMAGE_PREFIX) {
    return WEB_URL_PATTERN.test(rest)
      ? { kind: "image", url: rest }
      : { kind: "empty" };
  }

  if (isIconPackId(prefix) && rest) {
    return { kind: "icon", packId: prefix, name: rest };
  }

  return { kind: "empty" };
}

// rewrites old bare keys into the prefixed format so selection checks line up
export function normalizeIconValue(value?: string | null): string {
  const parsed = parseCategoryIcon(value);
  return parsed.kind === "icon"
    ? buildIconValue(parsed.packId, parsed.name)
    : (value ?? "");
}

// the library tab to open first for a stored value
export function getIconPackId(value?: string | null): IconPackId {
  const parsed = parseCategoryIcon(value);
  return parsed.kind === "icon" ? parsed.packId : LEGACY_ICON_PACK_ID;
}
