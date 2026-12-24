This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Testing

Finora uses a layered testing strategy covering business logic, UI components, API integration, and complete user workflows.

| Tool                  | Purpose                      |
| --------------------- | ---------------------------- |
| Vitest                | Unit and integration testing |
| React Testing Library | Accessible component testing |
| MSW                   | HTTP request mocking         |
| Playwright            | End-to-end browser testing   |
| V8                    | Code coverage reporting      |

### Available commands

| Command                   | Description                                       |
| ------------------------- | ------------------------------------------------- |
| `npm test`                | Run unit, component, and integration tests        |
| `npm run test:watch`      | Run tests in watch mode                           |
| `npm run test:coverage`   | Generate code coverage reports                    |
| `npm run build`           | Create a production build                         |
| `npm run test:e2e`        | Run end-to-end tests against the production build |
| `npm run test:e2e:ui`     | Open Playwright's interactive test runner         |
| `npm run test:e2e:report` | Open the Playwright HTML report                   |
| `npm run check`           | Run code validation and Vitest                    |

### Continuous Integration

GitHub Actions validates code formatting, linting, TypeScript, automated tests, production builds, and Docker image builds.

### Security testing

The test suite includes authentication, role-based authorization, protected routes, and HTTP 401/403 response verification.

All financial records and authentication identities used in tests are synthetic.

## Financial Dashboard

The dashboard demonstrates an enterprise-oriented
financial interface built with Next.js, TypeScript,
TanStack Query, Recharts, and Tailwind CSS.

Key capabilities include server-side data fetching,
query hydration, precise financial calculations,
interactive analytics, reusable transaction components,
and bilingual RTL/LTR support.

[Read the dashboard architecture documentation](docs/dashboard.md)

## Transaction Management

An enterprise-oriented transaction management module
built with Next.js, TypeScript, and TanStack Query.

### Features

- Server-side pagination, sorting, and filtering
- URL-driven filter state
- Reusable advanced data table
- Role-based access control
- Transaction creation and editing
- Validated status transitions
- Optimistic concurrency control
- Transaction history timeline
- CSV import and export
- Duplicate CSV import detection
- Internationalization and RTL support
- Dark and light themes

### Architecture

- Feature-based architecture
- Repository pattern
- Zod runtime validation
- Server-side authorization
- Integer-based monetary representation
- Targeted query cache invalidation

### Testing

- Unit testing with Vitest
- Repository integration tests
- End-to-end testing with Playwright

### Demo Limitations

Finora uses synthetic financial data and an in-memory
repository. Changes and transaction history may reset
when the server restarts.

It is a portfolio demonstration and is not intended
to process real financial transactions.
