# Financial Dashboard

## Overview

The Finora Financial Dashboard provides a consolidated view
of synthetic financial information, including account balance,
income, expenses, cash flow, and recent transactions.

## Features

- Financial KPI cards
- Net cash flow summary
- 7-day and 30-day reporting periods
- Daily income and expense charts
- Expense category breakdown
- Recent transactions
- URL-driven filtering
- English and Persian localization
- RTL and LTR support
- Light and dark themes
- Loading, empty, and error states

## Architecture

The dashboard uses Next.js Server Components for initial
data fetching and TanStack Query for client-side server
state management.

Initial data is fetched directly from the server repository
and transferred to the client using query dehydration
and hydration.

Client-side refresh requests use a protected Route Handler.

## Data Flow

```text
Transaction Repository
        |
Financial Calculation Engine
        |
Dashboard Repository
        |
Server Prefetch / Protected API
        |
TanStack Query
        |
Dashboard UI
```

## Financial Integrity

Financial amounts are represented as integer minor units.

BigInt is used for financial calculations to avoid
floating-point precision errors.

Monetary values are serialized as strings in API responses.

Chart values are converted to numbers only for visualization.
Original values are preserved for exact financial display.

## Security

- Server-side authentication
- Permission-based authorization
- Protected dashboard API
- Runtime validation using Zod
- Private, non-cacheable HTTP responses

## Testing

- Financial calculation unit tests
- Runtime schema validation tests
- Money and date formatter tests
- Component tests
- Playwright end-to-end tests
- Automated accessibility checks

## Limitations

This module uses synthetic data and demonstration accounts.

It does not connect to real banking systems, process real
payments, or provide a production accounting ledger.

The current implementation supports USD only and uses
a fixed reporting date for reproducible demonstration data.
