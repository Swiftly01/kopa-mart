import { useMemo } from "react";
import { Tag } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import { parseCategoryIcon } from "@/lib/category-icons";
import { useIconPack } from "@/hooks/category-icons/useIconPack";

interface CategoryIconProps {
  // the raw `category.icon` value, see lib/category-icons for the formats
  icon?: string | null;
  className?: string;
}

// renders a category icon from a library, an image, a legacy emoji or a fallback tag
export const CategoryIcon = ({ icon, className }: CategoryIconProps) => {
  const parsed = useMemo(() => parseCategoryIcon(icon), [icon]);
  const { pack } = useIconPack(
    parsed.kind === "icon" ? parsed.packId : undefined,
  );

  const sizeClass = cn("size-[1em]", className);

  if (parsed.kind === "image") {
    return (
      <img
        src={parsed.url}
        alt=""
        loading="lazy"
        className={cn(sizeClass, "object-contain")}
      />
    );
  }

  if (parsed.kind === "text") {
    return <span className={className}>{parsed.text}</span>;
  }

  if (parsed.kind === "icon") {
    // keep the space reserved while the pack downloads so the layout does not jump
    if (!pack)
      return <span className={cn(sizeClass, "inline-block")} aria-hidden />;

    const Icon = pack.icons[parsed.name];
    if (Icon) return <Icon className={sizeClass} aria-hidden />;
  }

  return <Tag className={sizeClass} aria-hidden />;
};

export default CategoryIcon;
