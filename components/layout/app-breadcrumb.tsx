"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { navigationItems } from "@/config/navigation";

export function AppBreadcrumb() {
  const segments = useSelectedLayoutSegments();

  const activeItem = navigationItems.find((item) => item.segment === segments[0]);

  if (!activeItem) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-2 text-sm">
        <li className="hidden text-muted-foreground sm:block">Workspace</li>

        <li aria-hidden="true" className="hidden sm:block">
          <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" />
        </li>

        <li className="truncate font-medium text-foreground">
          {segments.length === 1 ? (
            <span aria-current="page">{activeItem.title}</span>
          ) : (
            <Link href={activeItem.href} className="hover:underline">
              {activeItem.title}
            </Link>
          )}
        </li>
      </ol>
    </nav>
  );
}
