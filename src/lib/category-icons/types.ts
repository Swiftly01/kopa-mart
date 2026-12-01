import type { IconType } from "react-icons";

// icons of one topic inside a pack, keyed by the library export name
export interface IconGroup {
  label: string;
  icons: Record<string, IconType>;
}

// pack info that is known without downloading its icons
export interface IconPackMeta {
  id: string;
  label: string;
  // every export name of the library starts with this (e.g. "Fa")
  namePrefix: string;
  // dynamic import so the icons only download when they are needed
  load: () => Promise<{ default: IconGroup[] }>;
}

// one selectable icon in the picker
export interface IconEntry {
  // the string stored on the category
  value: string;
  label: string;
  Icon: IconType;
}

// a titled block of icons in the picker
export interface IconSection {
  title: string;
  entries: IconEntry[];
}
