// "08:00" -> "8:00 AM"
export function formatTime(value: string | null | undefined): string {
  if (!value) return "";
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return value;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

// "08:00","10:00" -> "8:00 AM - 10:00 AM"
export const formatTimeRange = (start: string, end: string) =>
  `${formatTime(start)} - ${formatTime(end)}`;

// "2026-11-26" -> "Thu, 26 Nov 2026"; parsed as a local date so it never shifts a day
export function formatPickupDate(value: string | null | undefined): string {
  if (!value) return "Not set";
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// "Samuel Adeyemi O." -> "SA"
export function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// "HH:mm" strings compare correctly as text
export const isEndAfterStart = (start: string, end: string) => end > start;
