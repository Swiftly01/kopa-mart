import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/utils";

// a titled white card; the header stacks on phones and goes side by side on tablets
export default function SectionCard({
  title,
  description,
  icon: Icon,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  icon?: ElementType;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("card-listing !transform-none", className)}>
      <header className="flex flex-col gap-3 p-4 border-b sm:flex-row sm:items-center sm:justify-between bg-secondary/40">
        <div className="flex items-start gap-3 min-w-0">
          {Icon && (
            <span className="flex items-center justify-center size-9 rounded-xl bg-primary/10 text-primary shrink-0">
              <Icon className="size-4" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold sm:text-base">{title}</h2>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        {action && <div className="flex flex-wrap gap-2 shrink-0">{action}</div>}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}
