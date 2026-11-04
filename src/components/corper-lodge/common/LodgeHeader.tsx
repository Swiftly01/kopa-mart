import type { ReactNode } from "react";
import { Home } from "lucide-react";

// the page title block with the availability pills, shared by the booking and my-lodge pages
export default function LodgeHeader({
  title = "Corpers' Lodge & Family House Space Booking",
  subtitle,
  pills,
}: {
  title?: string;
  subtitle: string;
  pills?: ReactNode;
}) {
  return (
    <header className="flex flex-col items-center gap-2 text-center">
      <span className="flex items-center justify-center size-14 rounded-full bg-primary/10 text-primary">
        <Home className="size-6" />
      </span>
      <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
      <p className="max-w-md text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
      {pills && <div className="flex flex-wrap justify-center gap-2">{pills}</div>}
    </header>
  );
}

export function Pill({ children, tone = "success" }: { children: ReactNode; tone?: "success" | "muted" }) {
  return (
    <span
      className={`px-2.5 py-1 text-[11px] rounded-full ${tone === "success" ? "bg-success/15 text-success" : "bg-secondary text-muted-foreground"}`}
    >
      {children}
    </span>
  );
}
