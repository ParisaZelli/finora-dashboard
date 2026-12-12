# ADR 003: Authentication and Authorization

## Status

Accepted

## Context

Finora requires session management and role-based authorization for its financial operations interface.

The application is a public portfolio demonstration and does not process real financial information or authenticate real banking customers.

## Decision

- Use Auth.js with JWT-based sessions.
- Store session tokens in protected cookies rather than localStorage.
- Enable public demonstration accounts through an explicit environment flag.
- Resolve user roles from a server-side user source.
- Centralize authentication and authorization in a server-side data access layer.
- Define permissions independently of user interface components.
- Enforce authorization in protected pages and API route handlers.
- Filter navigation and UI actions according to user permissions.
- Clear client-side query caches during authentication transitions.
- Use full document navigation after login and logout.

## Alternatives Considered

- Custom JWT authentication
- OAuth-based authentication
- External identity providers
- Database-backed sessions
- Auth.js with demo credentials

## Benefits

- Clear separation of authentication and authorization
- Centralized permission management
- Reduced exposure of session information to client components
- Consistent HTTP 401 and 403 responses
- Extensible identity and access management architecture

## Limitations

The current implementation uses public demo identities and does not establish the identity of real users.

It does not provide persistent user storage, password management, MFA, individual session revocation, or financial transaction authorization.

A production deployment would require a trusted identity provider, persistent user records, secure session lifecycle management, monitoring, and resource-level authorization.

The demo authentication mode must never be enabled for real financial information.
