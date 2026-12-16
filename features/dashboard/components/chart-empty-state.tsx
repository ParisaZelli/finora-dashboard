import { ChartNoAxesCombined } from "lucide-react";

interface ChartEmptyStateProps {
  message: string;
}

export function ChartEmptyState({ message }: ChartEmptyStateProps) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <ChartNoAxesCombined className="size-7" aria-hidden="true" />
      </div>

      <p className="max-w-64 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
