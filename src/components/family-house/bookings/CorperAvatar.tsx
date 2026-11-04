import { initialsOf } from "@/lib/family-house/time";
import { cn } from "@/lib/utils/utils";

export default function CorperAvatar({
  name,
  url,
  className,
}: {
  name: string;
  url?: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex items-center justify-center overflow-hidden text-xs font-semibold rounded-full size-10 shrink-0 bg-primary/10 text-primary",
        className,
      )}
    >
      {url ? <img src={url} alt="" className="object-cover w-full h-full" /> : initialsOf(name)}
    </span>
  );
}
