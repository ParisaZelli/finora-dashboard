import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/http/api-error";

function handleAuthenticationError(error: unknown) {
  if (typeof window === "undefined") {
    return;
  }

  if (!(error instanceof ApiError) || error.status !== 401) {
    return;
  }

  const segment = window.location.pathname.split("/")[1];

  const locale = segment === "fa" ? "fa" : "en";

  const loginPath = `/${locale}/login`;

  if (window.location.pathname === loginPath) {
    return;
  }

  window.location.replace(loginPath);
}

export function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: handleAuthenticationError,
    }),

    mutationCache: new MutationCache({
      onError: handleAuthenticationError,
    }),

    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 5 * 60 * 1000,

        refetchOnWindowFocus: true,
        refetchOnReconnect: true,

        retry: (failureCount, error) => {
          if (failureCount >= 1) {
            return false;
          }

          if (error instanceof ApiError) {
            return error.status >= 500;
          }

          return error instanceof TypeError;
        },
      },

      mutations: {
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}
