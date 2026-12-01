import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils/utils";
import { getCategoryIconLabel } from "@/lib/category-icons";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { IconPickerPanel } from "@/components/ui/icon-picker/IconPickerPanel";

interface IconPickerProps {
  value?: string;
  onChange: (iconValue: string) => void;
  disabled?: boolean;
  className?: string;
}

// button that opens a searchable multi-library icon picker
export const IconPicker = ({
  value,
  onChange,
  disabled,
  className,
}: IconPickerProps) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (iconValue: string) => {
    onChange(iconValue);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-md border border-input bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
        >
          <span className="flex items-center justify-center rounded-md size-6 bg-secondary text-base shrink-0">
            <CategoryIcon icon={value} />
          </span>
          <span className="flex-1 text-left truncate">
            {getCategoryIconLabel(value) ?? "Choose an icon"}
          </span>
          <ChevronDown className="size-4 text-muted-foreground shrink-0" />
        </button>
      </PopoverTrigger>
      {/* the panel mounts only while open, so no icons download until then */}
      <PopoverContent className="w-96 p-0" align="start">
        <IconPickerPanel value={value} onSelect={handleSelect} />
      </PopoverContent>
    </Popover>
  );
};

export default IconPicker;
