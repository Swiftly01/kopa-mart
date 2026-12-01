import { cn } from "@/lib/utils/utils";
import { ICON_PACKS, type IconPackId } from "@/lib/category-icons";

interface IconPackTabsProps {
  activePackId: IconPackId;
  onChange: (packId: IconPackId) => void;
}

// one tab per icon library
export const IconPackTabs = ({ activePackId, onChange }: IconPackTabsProps) => (
  <div role="tablist" className="flex gap-1 p-2 overflow-x-auto border-b">
    {ICON_PACKS.map((pack) => {
      const active = pack.id === activePackId;
      return (
        <button
          key={pack.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(pack.id)}
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
            active
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground hover:text-foreground",
          )}
        >
          {pack.label}
        </button>
      );
    })}
  </div>
);
