import { cn } from "@/lib/utils/utils";
import type { IconSection } from "@/lib/category-icons";

interface IconGridProps {
  sections: IconSection[];
  selectedValue?: string;
  onSelect: (value: string) => void;
}

// titled blocks of icon buttons
export const IconGrid = ({
  sections,
  selectedValue,
  onSelect,
}: IconGridProps) => (
  <div className="p-2 space-y-3 overflow-y-auto max-h-72">
    {sections.map((section) => (
      <section key={section.title}>
        <h4 className="px-1 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {section.title}
        </h4>
        <div className="grid grid-cols-8 gap-1">
          {section.entries.map(({ value, label, Icon }) => {
            const selected = value === selectedValue;
            return (
              <button
                key={value}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={selected}
                onClick={() => onSelect(value)}
                className={cn(
                  "flex items-center justify-center rounded-md size-10 text-lg transition-colors hover:bg-secondary",
                  selected
                    ? "bg-primary/15 text-primary ring-1 ring-primary"
                    : "text-foreground",
                )}
              >
                <Icon />
              </button>
            );
          })}
        </div>
      </section>
    ))}
  </div>
);
