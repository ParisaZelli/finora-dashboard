"use client";

import type { ReactNode } from "react";

import { QueryProvider } from "./query-provider";
import { UiStoreProvider } from "./ui-store-provider";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <UiStoreProvider>{children}</UiStoreProvider>
    </QueryProvider>
  );
}
