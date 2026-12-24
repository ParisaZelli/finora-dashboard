"use client";

import { ArrowRight, CircleDot, Pencil, Plus, RefreshCw } from "lucide-react";

import { useFormatter, useTranslations } from "next-intl";

import type { TransactionHistoryEvent } from "../schemas/transaction-details.schema";

import { TransactionStatusBadge } from "./transaction-status-badge";

interface TransactionTimelineProps {
  history: TransactionHistoryEvent[];
}

const eventIcons = {
  snapshot: CircleDot,
  created: Plus,
  edited: Pencil,
  status_changed: RefreshCw,
};

export function TransactionTimeline({ history }: TransactionTimelineProps) {
  const t = useTranslations("TransactionDetails");

  const format = useFormatter();

  const eventLabels = {
    snapshot: t("eventSnapshot"),
    created: t("eventCreated"),
    edited: t("eventEdited"),
    status_changed: t("eventStatusChanged"),
  };

  return (
    <section className="space-y-5 rounded-xl border bg-card p-5">
      <div className="space-y-1">
        <h2 className="font-semibold">{t("activityHistory")}</h2>

        <p className="text-xs text-muted-foreground">{t("historyNotice")}</p>
      </div>

      <ol className="space-y-6 border-s ps-5">
        {history.map((event) => {
          const Icon = eventIcons[event.kind];

          return (
            <li key={event.id} className="relative space-y-2">
              <div className="absolute -start-9 flex size-8 items-center justify-center rounded-full border bg-card">
                <Icon className="size-4 text-primary" aria-hidden="true" />
              </div>

              <p className="text-sm font-medium">{eventLabels[event.kind]}</p>

              <p className="text-xs text-muted-foreground">
                {event.at
                  ? format.dateTime(new Date(event.at), {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "UTC",
                    })
                  : t("unknownEventTime")}
              </p>

              {event.kind === "status_changed" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <TransactionStatusBadge status={event.fromStatus} />

                  <ArrowRight
                    className="size-4 text-muted-foreground rtl:rotate-180"
                    aria-hidden="true"
                  />

                  <TransactionStatusBadge status={event.toStatus} />
                </div>
              ) : (
                <TransactionStatusBadge status={event.status} />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
