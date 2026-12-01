import { useState } from "react";
import { Input } from "@/components/ui/input";
import { getIconPackId, normalizeIconValue } from "@/lib/category-icons";
import { useIconPickerSections } from "@/hooks/category-icons/useIconPickerSections";
import { IconGrid } from "./IconGrid";
import { IconPackTabs } from "./IconPackTabs";

interface IconPickerPanelProps {
  value?: string;
  onSelect: (value: string) => void;
}

// popover body: search box, library tabs and the icon grid
export const IconPickerPanel = ({ value, onSelect }: IconPickerPanelProps) => {
  const [query, setQuery] = useState("");
  const [activePackId, setActivePackId] = useState(() => getIconPackId(value));
  const { sections, isSearching, isLoading, isError } = useIconPickerSections(
    activePackId,
    query,
  );

  return (
    <>
      <div className="p-2 border-b">
        <Input
          autoFocus
          placeholder="Search all libraries…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-9"
        />
      </div>

      {/* tabs are hidden while searching because search covers every library */}
      {!isSearching && (
        <IconPackTabs activePackId={activePackId} onChange={setActivePackId} />
      )}

      {isLoading && <PanelMessage>Loading icons…</PanelMessage>}
      {isError && (
        <PanelMessage>Could not load this library. Try again.</PanelMessage>
      )}
      {!isLoading && !isError && sections.length === 0 && (
        <PanelMessage>No icons match "{query}"</PanelMessage>
      )}
      {sections.length > 0 && (
        <IconGrid
          sections={sections}
          selectedValue={normalizeIconValue(value)}
          onSelect={onSelect}
        />
      )}
    </>
  );
};

const PanelMessage = ({ children }: { children: React.ReactNode }) => (
  <p className="py-10 text-xs text-center text-muted-foreground">{children}</p>
);
