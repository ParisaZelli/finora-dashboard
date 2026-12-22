"use client";

import { useEffect, useState } from "react";

import { RotateCcw, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { TransactionQuery } from "../types/transaction.types";
import { readTransactionQuery } from "../utils/transaction-url-state";

export interface TransactionFilterOptions {
  accountIds: string[];
  categoryIds: string[];
}

interface TransactionFiltersProps {
  query: TransactionQuery;
  options: TransactionFilterOptions;

  onSearch: (value: string) => void;

  onChange: (patch: Partial<TransactionQuery>) => boolean;

  onReset: () => void;
}

interface FilterSelectProps {
  label: string;
  value: string;

  options: {
    label: string;
    value: string;
  }[];

  onChange: (value: string) => void;
}

const inputClassName =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring";

const SEARCH_DEBOUNCE_MS = 350;

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const hasValue = options.some((option) => option.value === value);

  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>

      <select
        className={inputClassName}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {!hasValue && <option value={value}>{value}</option>}

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TransactionFilters({
  query,
  options,
  onSearch,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  const t = useTranslations("TransactionFilters");

  const committedSearch = query.search ?? "";

  const [searchInput, setSearchInput] = useState(committedSearch);

  const [previousSearch, setPreviousSearch] = useState(committedSearch);

  const [dateError, setDateError] = useState(false);

  // Synchronize input when URL search changes.
  if (previousSearch !== committedSearch) {
    setPreviousSearch(committedSearch);
    setSearchInput(committedSearch);
  }

  // Debounced search
  useEffect(() => {
    let timeoutId: number | undefined;

    const normalizedSearch = searchInput.trim();

    if (normalizedSearch !== committedSearch) {
      timeoutId = window.setTimeout(() => {
        const current = readTransactionQuery(new URLSearchParams(window.location.search));

        // Ignore a pending search if URL search has changed.
        if ((current.query.search ?? "") !== committedSearch) {
          return;
        }

        onSearch(normalizedSearch);
      }, SEARCH_DEBOUNCE_MS);
    }

    // Cancel pending search on browser Back / Forward.
    const handlePopState = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }

      const current = readTransactionQuery(new URLSearchParams(window.location.search));

      setSearchInput(current.query.search ?? "");
      setDateError(false);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }

      window.removeEventListener("popstate", handlePopState);
    };
  }, [searchInput, committedSearch, onSearch]);

  const activeFilters = [
    query.search && `${t("search")}: ${query.search}`,

    query.status !== "all" && `${t("status")}: ${t(query.status)}`,

    query.type && query.type !== "all" && `${t("type")}: ${t(query.type)}`,

    query.accountId && `${t("account")}: ${query.accountId}`,

    query.categoryId && `${t("category")}: ${query.categoryId}`,

    query.from && `${t("from")}: ${query.from}`,

    query.to && `${t("to")}: ${query.to}`,
  ].filter((value): value is string => typeof value === "string" && Boolean(value));

  function handleReset() {
    setSearchInput("");
    setDateError(false);
    onReset();
  }

  return (
    <div className="space-y-4 rounded-xl border bg-card p-4">
      {/* Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            type="search"
            value={searchInput}
            maxLength={100}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("search")}
            className="h-10 ps-10"
          />
        </div>

        <Button variant="outline" onClick={handleReset}>
          <RotateCcw className="size-4" aria-hidden="true" />

          {t("reset")}
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <FilterSelect
          label={t("status")}
          value={query.status}
          options={[
            { value: "all", label: t("allStatuses") },
            { value: "completed", label: t("completed") },
            { value: "pending", label: t("pending") },
            { value: "failed", label: t("failed") },
            { value: "reversed", label: t("reversed") },
          ]}
          onChange={(value) =>
            onChange({
              status: value as TransactionQuery["status"],
            })
          }
        />

        <FilterSelect
          label={t("type")}
          value={query.type ?? "all"}
          options={[
            { value: "all", label: t("allTypes") },
            { value: "income", label: t("income") },
            { value: "expense", label: t("expense") },
          ]}
          onChange={(value) =>
            onChange({
              type: value as TransactionQuery["type"],
            })
          }
        />

        <FilterSelect
          label={t("account")}
          value={query.accountId ?? ""}
          options={[
            {
              value: "",
              label: t("allAccounts"),
            },
            ...options.accountIds.map((id) => ({
              label: id,
              value: id,
            })),
          ]}
          onChange={(value) =>
            onChange({
              accountId: value || undefined,
            })
          }
        />

        <FilterSelect
          label={t("category")}
          value={query.categoryId ?? ""}
          options={[
            {
              value: "",
              label: t("allCategories"),
            },
            ...options.categoryIds.map((id) => ({
              label: id,
              value: id,
            })),
          ]}
          onChange={(value) =>
            onChange({
              categoryId: value || undefined,
            })
          }
        />
      </div>

      {/* Date range */}
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">{t("from")}</span>

          <input
            type="date"
            dir="ltr"
            value={query.from ?? ""}
            max={query.to}
            className={inputClassName}
            onChange={(event) => {
              const success = onChange({
                from: event.target.value || undefined,
              });

              setDateError(!success);
            }}
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">{t("to")}</span>

          <input
            type="date"
            dir="ltr"
            value={query.to ?? ""}
            min={query.from}
            className={inputClassName}
            onChange={(event) => {
              const success = onChange({
                to: event.target.value || undefined,
              });

              setDateError(!success);
            }}
          />
        </label>
      </div>

      <p className="text-xs text-muted-foreground">{t("calendarNote")}</p>

      {dateError && (
        <p role="alert" className="text-sm text-destructive">
          {t("invalidDateRange")}
        </p>
      )}

      {/* Active filter indicators */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t pt-4">
          <span className="text-sm text-muted-foreground">
            {t("activeFilters", {
              count: activeFilters.length,
            })}
          </span>

          {activeFilters.map((filter) => (
            <Badge
              key={filter}
              variant="secondary"
              className="max-w-full whitespace-normal break-all"
            >
              {filter}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
