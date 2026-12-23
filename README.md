# Konflux

Konflux is a mobile group-planning app. It helps friends, classmates, and other groups agree on a time for a shared activity without asking every member to expose their full calendar.

The product starts with a simple question: **when can everyone meet?** A member creates or joins a group, proposes an activity and a date range, then offers candidate times. Group members vote on the times that work for them. The proposal creator reviews the totals and confirms one slot, which appears in the calendar.

## Product flow

1. Create a group and invite other members, or join with an invitation.
2. Choose how much availability information to share with that group.
3. Propose an activity, its duration, and a date range.
4. Review candidate times calculated by the backend from saved busy blocks, blocking personal events, confirmed plans, and group visibility rules.
5. Vote for any offered times that work. An empty vote means none of the offered times work.
6. The creator confirms a slot that has at least one vote. The confirmed plan appears in the calendar.

## Features

- Group creation, invitation, joining, member details, and availability visibility settings.
- Plan proposals, candidate-time search, voting, vote totals, and creator confirmation.
- Calendar views for personal events and confirmed group plans.
- Personal to-dos with optional due dates, completion state, and visibility settings.
- Weekly recurring busy-time settings used by candidate-time search.
- Light and dark themes with shared mobile UI components.

Availability privacy is enforced by the backend. Candidate results return aggregate availability counts rather than private event details. Members set visibility per group: `hidden`, `busy_only`, `titles`, or `full`. A member with hidden availability is treated as unavailable when candidate slots are calculated.

To-do visibility uses `hidden`, `titleOnly`, and `public`. In the initial API rules, `public` means visible to permitted group members, not globally discoverable. To-dos are independent tasks and do not block candidate plan times.

## Project status

The mobile app uses the separate Spring Boot API for authenticated group, plan, calendar, to-do, and recurring availability flows. Clerk supplies session tokens to the mobile API client. The backend and its local PostgreSQL setup live in the sibling [`konflux-backend`](../konflux-backend) repository.

The app is a development project. There is no production API deployment configured in this repository. Phone calendar import, notifications, and the home-screen widget are not part of the connected flows yet. The old Zustand stores remain for prototype data and local state; they are not the source of truth for API-backed flows.

## Technology stack

- **Expo SDK 58** and **React Native** for Android, iOS, and web.
- **Expo Router** for file-based navigation.
- **TypeScript** for app models and API contracts.
- **Clerk Expo** for sign-in and session tokens.
- **TanStack Query** for API caching, loading, mutations, and invalidation.
- **Uniwind** and **React Native Reusables** for styling and shared UI components.
- **Zustand** for prototype and local state that remains in the app.
- **Expo UI** for native date and time pickers.

The mobile app and backend are separate projects. The mobile code calls the versioned JSON API under `/api/v1`; it does not connect directly to PostgreSQL.

## Requirements

- [Bun](https://bun.sh/) for dependency installation and the lockfile in this repository.
- A current Node.js runtime supported by the installed Expo SDK.
- Android Studio and an Android emulator for local Android development, or an Android phone on the same network as the development computer.
- Xcode and an iOS simulator for local iOS development on macOS.
- A Clerk development application and the Konflux backend for authenticated, API-backed features.

The web target can start without a mobile simulator. Authenticated API features still need Clerk configuration and a reachable backend.

## Install and run

From this repository:

```bash
bun install
cp .env.example .env
```

Set the values in `.env` as described below, then start Expo:

```bash
bun run dev
```

Expo starts the development server. Use its terminal shortcuts to open Android, iOS, or web. The available scripts are:

```bash
bun run dev      # Start Expo with a cleared Metro cache
bun run android  # Start Expo and open Android
bun run ios      # Start Expo and open iOS
bun run web      # Start the web target
```

Some native modules may require a development build instead of Expo Go. Use the project’s EAS development profile when native code is not included in the installed Expo Go version.

## Configure the API and sign-in

The app reads two public configuration values from `.env`:

```dotenv
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api/v1
```

- Use the Clerk **publishable key** from a development application. The app must never contain the Clerk secret key.
- For the Android emulator, `10.0.2.2` reaches the development computer’s localhost. For a physical phone, set `EXPO_PUBLIC_API_URL` to the computer’s LAN address, such as `http://192.168.1.20:8080/api/v1`.
- The phone and computer must share a network, and the computer firewall must allow the backend port.
- Restart Expo after changing `.env` because Expo inlines public environment values at startup/build time.

Follow [`docs/clerk-auth-testing.md`](docs/clerk-auth-testing.md) for Clerk Native API setup. Follow [`docs/groups-api-integration.md`](docs/groups-api-integration.md) for the mobile API address and group flow.

### Start the local backend

The backend repository provides PostgreSQL and the API through Docker Compose. From the sibling repository:

```bash
cd ../konflux-backend
cp .env.example .env
# Configure the local database and Clerk issuer/JWKS values in .env.
docker compose up -d --build
```

Then return to `konflux`, sign in, and use the app. Backend setup details and API behavior are documented in [`konflux-backend/docs`](../konflux-backend/docs/README.md).

## Repository map

```text
app/                 Expo Router screens and navigators
components/          Feature screens and reusable UI
lib/                 API clients, TanStack Query hooks, models, and local stores
docs/                Development and integration guides
assets/              App icons and splash assets
```

Useful implementation guides:

- [Development guide](docs/DEVELOPMENT_GUIDE.md)
- [Group API integration](docs/groups-api-integration.md)
- [Plan API integration](docs/plan-api-integration.md)
- [Clerk sign-in testing](docs/clerk-auth-testing.md)
- [Project management pitch plan](docs/project-management/management-project-pitch-plan.md)
- [Product backlog](docs/project-management/management-product-backlog.md)
- [Sprint backlogs and planning](docs/project-management/management-sprint-backlogs.md)
- [French project presentation](docs/project-management/Konflux-gestion-de-projet.pptx)

## Development notes

- API requests obtain a current Clerk session token and send it as a bearer token.
- TanStack Query owns remote API state. Feature components should use the API/query modules rather than treating legacy mock stores as server data.
- Candidate availability and authorization rules belong on the backend. Client checks improve the interface but do not replace server validation.
- The mobile repository does not currently define a dedicated test or lint script in `package.json`. The API integration guides include manual verification flows; backend tests live in the backend repository.
