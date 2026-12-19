import { Skeleton } from "@/components/ui/skeleton";

import { Card, CardContent } from "@/components/ui/card";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 max-w-full" />

          <Skeleton className="h-4 w-80 max-w-full" />
        </div>

        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="size-9" />
        </div>
      </div>

      {/* Reporting period */}
      <Skeleton className="h-5 w-72 max-w-full" />

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="gap-0 py-5">
            <CardContent className="space-y-4 px-5">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-28 max-w-full" />

                <Skeleton className="size-10 shrink-0 rounded-xl" />
              </div>

              <div className="space-y-2">
                <Skeleton className="h-8 w-36 max-w-full" />

                <Skeleton className="h-4 w-32 max-w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Net cash flow */}
      <Card className="py-4">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-4">
            <Skeleton className="size-12 rounded-xl" />

            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-44" />
            </div>
          </div>

          <Skeleton className="h-8 w-28" />
        </CardContent>
      </Card>

      {/* Financial charts */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardContent className="space-y-5">
            <Skeleton className="h-5 w-32" />

            <Skeleton className="h-4 w-56 max-w-full" />

            <div className="flex h-72 items-end justify-around gap-3">
              {Array.from({ length: 10 }, (_, index) => (
                <Skeleton
                  key={index}
                  className="w-full max-w-8"
                  style={{
                    height: `${30 + ((index * 17) % 65)}%`,
                  }}
                />
              ))}
            </div>

            <Skeleton className="mx-auto h-4 w-36" />
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardContent className="space-y-5">
            <Skeleton className="h-5 w-40" />

            <Skeleton className="mx-auto size-48 max-w-full rounded-full" />

            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent transactions */}
      <Card className="min-w-0">
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-44 max-w-full" />

              <Skeleton className="h-4 w-56 max-w-full" />
            </div>

            <Skeleton className="h-9 w-36" />
          </div>

          <Skeleton className="h-10 w-full" />

          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 border-b pb-3 last:border-b-0"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Skeleton className="size-10 shrink-0 rounded-xl" />

                <div className="min-w-0 space-y-2">
                  <Skeleton className="h-4 w-28 max-w-full" />

                  <Skeleton className="h-3 w-16 max-w-full" />
                </div>
              </div>

              <Skeleton className="hidden h-4 w-24 sm:block" />

              <Skeleton className="h-4 w-20" />

              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
