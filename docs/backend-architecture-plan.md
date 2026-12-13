# Konflux Backend Architecture Plan

**Status:** Proposed for review  
**Last checked:** 2026-12-11  
**Purpose:** Starting reference for a fresh session implementing the Konflux backend

This document proposes the first backend architecture for the existing Expo mobile app. It records what is already decided, what is recommended, what remains open, and the order in which an agent should implement the backend. It is a plan, not an accepted ADR, production configuration, or running CI workflow. Approve or change the proposals before treating them as fixed decisions.

## 1. Starting point in the current repository

- The repository root currently contains the Expo / React Native app. There is no Java backend module yet.
- Zustand stores in `lib/` hold mock groups, memberships, invites, events, to-dos, weekly availability, plans, slots, and responses.
- The mobile app already models core relationships. In particular, memberships are the source of group membership, plan responses refer to plan and member IDs, and confirmed plan slots provide the schedule shown on the calendar.
- Store data is in memory and uses a fixed mock user. Backend work must replace those assumptions with authenticated IDs and persistent records.
- The proposed database details are in [backend-database-model-proposal.md](backend-database-model-proposal.md). That document is the schema companion to this plan.

## 2. Proposed decisions at a glance

| Area | Proposal | Status / reason |
| --- | --- | --- |
| Backend language/framework | Java with Spring Boot | Chosen by the project owner; exact version proposed below |
| Spring Boot | 4.2.0 | Latest stable release checked on 2026-12-11; a greenfield service has no older Boot compatibility requirement |
| Java | 25 LTS | Long-term-support JDK; supported by Spring Boot 4.2 |
| Primary database | PostgreSQL 18.7 | Supported, mature major line with current patch updates and native UUIDv7 generation |
| Architecture | One modular monolith | Easy to build and deploy; enough separation by feature without distributed-system overhead |
| Persistence | Spring Data JPA / Hibernate | Familiar relational mapping; database changes remain explicit in SQL migrations |
| Schema migrations | Flyway | Versioned migrations checked into the backend module |
| API | JSON REST, path version `/api/v1` | Fits the Expo client and current resource model |
| Authentication | OIDC login provider; Spring Security validates access tokens | Provider still needs to be selected; API owns app authorization, not password storage |
| API contract | OpenAPI 3.1 document maintained with the backend | Keeps mobile and backend payloads reviewable together |
| Build | Maven Wrapper | Reproducible local and CI builds without requiring a global Maven install |
| Deployment | Containerized Spring Boot app; hosting platform TBD | Do not add a fake deploy job before a target and credentials exist |
| CI | GitHub Actions, build and verify on pull requests and `main` | Draft included below; install it when `backend/` is scaffolded |

Spring Boot 4.2.0 is the current stable release and officially supports Java 17 through 27. Java 25 is an LTS release. PostgreSQL 18.7 is currently supported through November 2030; PostgreSQL 19.0 was released recently, so 18.7 is the more conservative starting line. PostgreSQL 18 includes native UUIDv7 generation. See [Spring Boot requirements](https://docs.spring.io/spring-boot/system-requirements.html), [Adoptium support schedule](https://adoptium.net/support/), [PostgreSQL support policy](https://www.postgresql.org/support/versioning/), and [PostgreSQL 18 UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html).

The exact patch versions should be rechecked when the backend is scaffolded. Pin supported patch versions through Maven's Spring Boot parent or BOM, and update them through routine dependency maintenance.

## 3. Architecture shape

Build one stateless Spring Boot application backed by PostgreSQL. Organize the code by business feature, with small API, application, domain, and persistence areas inside each feature. Controllers handle HTTP and DTO validation; application services enforce business rules and transactions; repositories perform data access. Keep JPA entities internal and return request/response DTOs to the mobile client.

```text
konflux/
├── app/                         # Existing Expo Router app
├── components/                  # Existing React Native UI
├── lib/                         # Existing Zustand stores and client logic
├── backend/
│   ├── pom.xml
│   ├── mvnw, mvnw.cmd, .mvn/
│   ├── compose.yaml             # Local PostgreSQL for development
│   ├── openapi/konflux-v1.yaml
│   └── src/
│       ├── main/java/app/konflux/
│       │   ├── identity/
│       │   ├── groups/
│       │   ├── availability/
│       │   ├── plans/
│       │   ├── calendar/
│       │   ├── todos/
│       │   └── shared/           # API errors and cross-cutting configuration only
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/
│       └── test/java/app/konflux/ # Mirrors feature packages
└── .github/workflows/backend-ci.yml
```

Use Spring MVC with blocking JPA for the initial service. Do not introduce WebFlux, microservices, Kafka, Redis, or a separate API gateway for the first version. Add infrastructure when an observed need calls for it.

### Feature boundaries

- **Identity:** map the authenticated OIDC subject to a Konflux profile.
- **Groups:** create groups, memberships, visibility preferences, and invitations.
- **Availability:** weekly busy blocks and private one-off event intervals; return only privacy-safe candidate data.
- **Plans:** candidate search, proposals, participant snapshot, responses, results, and confirmation.
- **Calendar:** user-created events and a read model that also includes confirmed group plan slots.
- **To-dos:** user-owned tasks with optional due dates and completion state.

## 4. Database and persistence rules

Use the normalized PostgreSQL model proposed in [backend-database-model-proposal.md](backend-database-model-proposal.md). Core tables are users, groups, group memberships, group invites, calendar events, todos, weekly busy blocks, group plans, plan participants, plan slots, plan responses, and selected response slots.

Key rules for implementation:

- Use PostgreSQL `UUID` primary keys generated as UUIDv7. Return them as strings in JSON for the Expo client. Resolve an external identity-provider subject to an internal `users.id`; never accept `ownerId`, `createdBy`, or `memberId` from an untrusted request when it should come from the signed-in user.
- Add foreign keys, unique constraints, and `CHECK` constraints for important invariants. For example: one membership per group/user, one response per plan/user, positive event intervals, and one selection per response/slot.
- Apply schema changes only through Flyway migrations such as `V1__initial_schema.sql`. Configure Hibernate schema handling to `validate`, never `update` in shared environments.
- Store event and plan-slot instants as `TIMESTAMPTZ`; serialize them as ISO 8601 UTC instants. Store an all-day to-do due date as SQL `DATE`. Store recurring weekly availability as local weekday/minute ranges interpreted using the user's IANA time zone.
- Do not persist visual fields such as card accent colors. Derive presentation from app data.
- Do not duplicate a confirmed plan into `calendar_events`. Build calendar items from personal events plus confirmed plans joined to their selected slot. Keep a single source of truth for the date/time.
- Use transactions for group creation, joining, proposal creation, vote replacement, and confirmation. Confirmation must check that the caller is the creator, the plan is still voting, and the selected slot belongs to that plan before changing state.
- Use development/test fixtures for mock users and groups. Do not insert sample people or passwords into production databases.

Use PostgreSQL for transactional business data. Do not add a document database for current needs. If later features include full-text search, analytics, or high-volume notifications, evaluate those separately without moving core membership and voting state out of PostgreSQL.

## 5. API design proposal

Base path: `/api/v1`. Use plural, kebab-case resource names and camelCase JSON fields to match the TypeScript client. Use `application/json` and ISO 8601 timestamps. Keep controllers thin and put authorization and business validation in application services.

| Method and path | Use |
| --- | --- |
| `GET /api/v1/me` | Current user's profile and server-side identity |
| `GET /api/v1/groups?cursor=...&limit=...` | Groups the current user belongs to |
| `POST /api/v1/groups` | Create a group and owner membership atomically |
| `GET /api/v1/groups/{groupId}` | Group details, current membership, and permitted member summaries |
| `GET /api/v1/groups/{groupId}/plans?status=...` | Group plans, cursor-paginated |
| `POST /api/v1/groups/{groupId}/memberships` | Join using an invite code in the request body |
| `PATCH /api/v1/groups/{groupId}/members/me` | Update the current user's visibility preference |
| `POST /api/v1/groups/{groupId}/plan-candidates` | Calculate possible slots for a title, duration, and date range without saving a proposal |
| `POST /api/v1/groups/{groupId}/plans` | Create a proposal with selected slots and eligible participant snapshot |
| `GET /api/v1/plans/{planId}` | Plan detail, slots, response counts, and confirmation state |
| `PUT /api/v1/plans/{planId}/responses/me` | Create or replace the signed-in member's response; empty slot list means no offered time works |
| `POST /api/v1/plans/{planId}/confirmation` | Creator confirms one slot; state change is atomic and one-time |
| `GET /api/v1/calendar-items?from=...&to=...` | Personal events and confirmed group plans in a date range |
| `POST /api/v1/calendar-events` | Create a personal calendar event |
| `PATCH /api/v1/calendar-events/{eventId}` | Edit an event owned by the current user |
| `DELETE /api/v1/calendar-events/{eventId}` | Delete an event owned by the current user |
| `GET /api/v1/todos?status=...&cursor=...&limit=...` | List the current user's to-dos |
| `POST /api/v1/todos` | Create a to-do with optional due date |
| `PATCH /api/v1/todos/{todoId}` | Update title, due date, visibility, or completion |
| `DELETE /api/v1/todos/{todoId}` | Delete an owned to-do |

The candidate endpoint should return slot instants and an availability count, never private event data. Creating a plan stores only the candidate slots the proposer selected. Recheck candidate bounds, duration, group membership, and slot intervals on the server; client checks are for user experience only.

Use cursor pagination with a bounded `limit` for lists that can grow, such as group plans and to-dos. Add filters only for real screen needs. Avoid returning an unbounded group's full event history.

### HTTP outcomes and errors

- `200` for successful reads and updates with a response body.
- `201 Created` for new groups, memberships, plans, events, and to-dos, with a `Location` header where it identifies a retrievable resource.
- `204 No Content` for successful deletion.
- `400` for malformed input, `401` for missing/invalid authentication, `403` for a known user without permission, `404` for missing resources, `409` for invalid state transitions or duplicate membership, and `429` for rate limits.
- Use Spring's `ProblemDetail` / RFC 9457 format for consistent errors. Do not expose SQL, stack traces, invite hashes, tokens, or other secrets.
- Keep `/api/v1` stable. Add a new path version only for an incompatible public contract change.

Maintain the OpenAPI contract in `backend/openapi/konflux-v1.yaml` alongside endpoint implementation. Use it to review mobile request/response types before wiring backend calls into Zustand.

## 6. Authentication and authorization

Recommended direction: use an OpenID Connect provider for sign-in and have Spring Security validate its bearer access tokens as an OAuth2 Resource Server. The identity provider vendor is an open decision. The backend should map the token issuer and subject to an internal user record and derive the acting user from the authenticated principal on every request.

- Never trust a user ID supplied in the request body for ownership, membership, votes, or plan confirmation.
- Deny access by default. Check group membership and ownership in application services for every protected operation.
- Group privacy settings govern which schedule details are returned. Availability search should calculate against busy intervals on the server and reveal only slot counts/times allowed by product rules.
- Treat invite links as bearer secrets: high-entropy token, store only a hash, allow expiration/revocation, avoid logging it, and rate-limit acceptance attempts.
- Keep database credentials and OIDC secrets in environment/hosting secrets, never in app source or Expo environment variables bundled into the client.
- Configure CORS only for browser/web clients that need it. Native mobile requests are not protected by CORS; authorization must be enforced by the API.
- Use TLS in deployed environments, input validation, structured logs with personal data redacted, and dependency updates through reviewed PRs.

## 7. Testing and local development

Use Maven Wrapper and a local PostgreSQL 18.7 container in `backend/compose.yaml`. The development app may use local environment variables; commit only `.env.example` with placeholders, never real secrets.

Minimum verification for each backend feature:

1. Unit tests for business rules (membership, privacy, voting, and plan state transitions).
2. Repository/integration tests against PostgreSQL 18, including Flyway migrations and constraints.
3. Controller tests for validation, HTTP statuses, JSON shape, and access control.
4. A focused end-to-end test for create group → join → propose → vote → confirm → calendar, using two authenticated test identities.

Prefer deterministic fixtures and isolated test data. CI tests must use PostgreSQL, not H2, so SQL behavior and migrations match the production engine. Seed records only in test/dev profiles.

## 8. GitHub Actions workflow proposal

Do not add this workflow as an active file until the `backend/` Maven module exists; otherwise it cannot pass. Once scaffolded, add it at `.github/workflows/backend-ci.yml`. It runs verification on pull requests and pushes to `main`, starts PostgreSQL for integration tests, and builds the application with the Maven Wrapper. It intentionally does not deploy because the deployment platform and credentials have not been selected.

The action tags below were checked against the official action repositories on 2026-12-11: [checkout](https://github.com/actions/checkout) and [setup-java](https://github.com/actions/setup-java). Review and pin action SHAs according to the repository's security policy when installing the workflow.

```yaml
name: Backend CI

on:
  pull_request:
    paths:
      - "backend/**"
      - ".github/workflows/backend-ci.yml"
      - "docs/backend-architecture-plan.md"
      - "docs/backend-database-model-proposal.md"
  push:
    branches: [main]
    paths:
      - "backend/**"
      - ".github/workflows/backend-ci.yml"
      - "docs/backend-architecture-plan.md"
      - "docs/backend-database-model-proposal.md"
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: backend-ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    name: Build and verify
    runs-on: ubuntu-latest
    timeout-minutes: 20

    services:
      postgres:
        image: postgres:18.7
        env:
          POSTGRES_DB: konflux_test
          POSTGRES_USER: konflux
          POSTGRES_PASSWORD: konflux_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U konflux -d konflux_test"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Check out source
        uses: actions/checkout@v7

      - name: Set up Java 25
        uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: "25"
          cache: maven

      - name: Verify backend
        working-directory: backend
        run: ./mvnw --batch-mode --no-transfer-progress verify
        env:
          SPRING_DATASOURCE_URL: jdbc:postgresql://localhost:5432/konflux_test
          SPRING_DATASOURCE_USERNAME: konflux
          SPRING_DATASOURCE_PASSWORD: konflux_test
          SPRING_PROFILES_ACTIVE: test
```

For the first CD stage, add a separate job only after choosing a container registry and hosting platform. It should publish an immutable image on `main`, then deploy to a staging environment using GitHub Environments and protected secrets. Production deployment should require an approval gate. Avoid building a multi-cloud abstraction before there is a deployment target.

## 9. Scale and operations strategy

Start with one stateless API service and one managed PostgreSQL database. Scale the service horizontally when measured request load requires it; keep per-user state in PostgreSQL, not process memory. Use PostgreSQL indexes for foreign keys and observed query patterns, especially membership lookups, plan status by group, event time ranges by owner, and to-dos by owner/status/due date.

Start with Spring Boot Actuator health endpoints and basic metrics/logging. Keep health checks separate from detailed operational endpoints, which should not be public. Set connection-pool limits and request timeouts appropriate to the selected hosting platform; tune after observing load rather than guessing. Enable automated database backups and rehearse restoration before real user data is important.

Do not add Redis, read replicas, queues, sharding, or microservices to the initial implementation. Revisit them only with measured evidence, such as availability queries becoming too expensive, notification delivery requiring durable asynchronous processing, or database load exceeding the managed instance's capacity.

## 10. Implementation phases for the next agent

1. **Confirm proposals:** approve or edit versions, Postgres, OIDC approach, and the open business rules in the database proposal.
2. **Scaffold only `backend/`:** Spring Initializr, Spring Boot 4.2.0, Java 25, Maven Wrapper, MVC, validation, JPA, Security resource server, Actuator, PostgreSQL driver, Flyway, and test dependencies. Keep Expo files untouched.
3. **Local database and first migration:** add Compose for PostgreSQL 18.7, create identity/profile, group/membership, and invite tables, and verify clean migration from an empty database.
4. **API contract and error handling:** add OpenAPI, DTO validation, Problem Details, security configuration, and `/api/v1/me`.
5. **Implement the group vertical slice:** create/list/get groups, invite creation and acceptance, membership privacy, and tests with two identities.
6. **Implement scheduling:** availability query, plan candidates, proposal creation and participant snapshot, vote replacement, results, and one-time confirmation.
7. **Implement personal data:** calendar events, to-dos, date-range calendar read model, and ownership/privacy tests.
8. **Connect the Expo app:** replace Zustand mock actions with API calls incrementally; retain stores as client state/cache, add loading/error/empty states, and remove `CURRENT_USER_ID` from production paths.
9. **Install CI:** add the workflow above and require it on backend pull requests. Add a separate deployment job after hosting is selected.

Each phase should leave the app and backend buildable. Do not implement all features in one large change.

## 11. Decisions still needed from the project owner

These are intentionally open; a fresh agent must not silently invent answers:

1. Which OIDC sign-in provider should issue mobile access tokens?
2. What does `hidden` availability mean to plan calculation: exclude the member, treat them as unavailable, or compute privately but reveal no event details?
3. Are members who join after a proposal is created eligible to vote on it? This plan recommends snapshotting participants when voting begins.
4. Should the proposer be pre-marked as available for every proposed slot, as the mock store currently does?
5. What are the actual to-do visibility audiences? Current internal labels (`dogs`, `homies`, `titleOnly`) need product-level definitions.
6. Can a plan creator confirm any slot with votes, or must a threshold/majority be met?
7. Which hosting platform and region will run the API and managed PostgreSQL database?
8. Is PostgreSQL 18.7 acceptable for the selected managed provider at implementation time?

Once these proposals are accepted, record the lasting technology and data decisions as numbered ADRs under `docs/adr/`. Until then, keep this plan marked **Proposed**.

## Official references checked

- [Spring Boot 4.2.0 system requirements](https://docs.spring.io/spring-boot/system-requirements.html)
- [Spring Boot 4.2.0 release](https://github.com/spring-projects/spring-boot/releases)
- [Eclipse Temurin support schedule](https://adoptium.net/support/)
- [PostgreSQL supported versions](https://www.postgresql.org/support/versioning/)
- [PostgreSQL 18 UUID generation functions](https://www.postgresql.org/docs/18/functions-uuid.html)
- [actions/checkout](https://github.com/actions/checkout)
- [actions/setup-java](https://github.com/actions/setup-java)
