import { cn } from "@/lib/utils/utils";

// small coloured pill; pass an entry of lib/family-house/statusStyles
export default function StatusBadge({
  style,
  className,
}: {
  style: { label: string; className: string };
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium",
        style.className,
        className,
      )}
    >
      {style.label}
    </span>
  );
}
