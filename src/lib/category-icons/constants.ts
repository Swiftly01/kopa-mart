import type { IconPackId } from "./packs";

// keep in sync with CATEGORY_ICON_MAX_LENGTH on the backend
export const CATEGORY_ICON_MAX_LENGTH = 255;

// icon preselected for a new category
export const DEFAULT_CATEGORY_ICON = "fa6:FaTag";

// old values saved without a library prefix (e.g. "FaCar") belong to this pack
export const LEGACY_ICON_PACK_ID: IconPackId = "fa6";

// most icons shown while searching across every library
export const ICON_SEARCH_LIMIT = 120;
