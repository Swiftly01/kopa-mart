import type { ReactNode } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// loading / error / empty wrapper so every screen handles these the same way
export default function QueryState({
  isLoading,
  isError,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
  children: ReactNode;
}) {
  if (isLoading) {
    return <Loader2 className="mx-auto my-12 size-8 animate-spin text-primary" />;
  }
  if (isError) {
    return (
      <div className="py-12 space-y-3 text-center">
        <AlertCircle className="mx-auto size-8 text-destructive" />
        <p className="text-sm text-muted-foreground">Could not load this section.</p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    );
  }
  return <>{children}</>;
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="px-4 py-10 space-y-2 text-center">
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {action}
    </div>
  );
}
