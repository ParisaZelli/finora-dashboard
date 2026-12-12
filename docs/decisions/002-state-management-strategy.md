# ADR 002: State Management and Data Access Strategy

## Status

Accepted

## Context

Finora requires a predictable and maintainable approach to managing financial data, asynchronous API requests, application preferences, and interactive UI state.

Using a single global store for all application state may introduce unnecessary synchronization and coupling.

## Decision

Finora adopts a state management strategy based on the ownership and lifecycle of each type of state.

- TanStack Query manages remote server state, caching, request cancellation, and mutations.
- Zustand manages shared client-side UI preferences.
- React local state manages isolated component interactions.
- URL search parameters will manage shareable filters, sorting, and pagination.
- Zod validates API contracts at runtime.
- A typed Fetch wrapper centralizes HTTP response validation and error handling.
- Next.js Route Handlers provide a read-only demonstration API.

Server-side repositories remain independent of client-side presentation logic.

## Benefits

- Clear state ownership
- Reduced duplication of server data
- Predictable caching behavior
- Runtime API contract validation
- Improved testability
- Separation between business features and infrastructure

## Trade-offs

- Multiple state management mechanisms require clear conventions.
- Runtime validation introduces processing overhead.
- Server-side hydration and personalized caching require additional care.
- The initial demonstration backend does not provide persistent storage.

## Security Considerations

Server-side query caches must not be shared across users. Authentication, authorization, session-scoped data handling, and cache cleanup will be implemented in the authentication milestone.

No real financial data is used in the demonstration environment.
