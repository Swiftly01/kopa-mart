// Turns form values into request bodies. The API rejects unknown fields and
// treats a missing field as "not provided", so empty answers are left out.

export function compact<T extends Record<string, unknown>>(values: T): Partial<T> {
  const out: Partial<T> = {};
  for (const key of Object.keys(values) as (keyof T)[]) {
    const value = values[key];
    if (value === undefined || value === null) continue;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed === "") continue;
      out[key] = trimmed as T[keyof T];
    } else if (typeof value === "number" && Number.isNaN(value)) {
      continue;
    } else {
      out[key] = value;
    }
  }
  return out;
}

// for PATCH fields that accept null: an emptied field clears the stored value
export const orNull = (value: string | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

// "" / "12" -> undefined / 12 (number inputs hand back strings)
export function toOptionalNumber(value: string | number | undefined): number | undefined {
  if (value === undefined || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

// "true" / "false" (from the URL) -> boolean | undefined for the API
export const toBool = (value: string): boolean | undefined =>
  value === "true" ? true : value === "false" ? false : undefined;

// "tel:" link that works on phones; the API stores local format, 0803... -> +234803...
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
