# Konflux App Development Guide

A practical guide to how this app is built, how its pieces fit together, and a repeatable way to start the next Expo / React Native project.

> This describes the project as it is today. Konflux is still a UI prototype: its sample data is local, there is no backend or sign-in flow yet, and some actions are placeholders.

## 1. The mental model

Think of the app as five layers:

```text
Expo app setup
└── Routes and navigation     app/
    └── Screen composition    components/<feature>/
        ├── Shared UI         components/ui/
        └── App data/state    lib/*-store.ts
```

The route file in `app/` is the screen's address and navigation entry. It normally renders a screen component from `components/`.

- **Expo** runs the React Native app and supplies platform tools such as the development server and builds.
- **Expo Router** maps files in `app/` to screens and connects screens with tabs and stacks.
- **React Native** supplies the UI building blocks such as `View`, `Text`, `Pressable`, `TextInput`, and lists.
- **Uniwind** lets us style those React Native components with `className` utilities and theme tokens.
- **React Native Reusables (RNR)** provides accessible, customizable component implementations that live in this repository under `components/ui/`.
- **Zustand** holds data that multiple screens or components need to read or change.

The route file should mostly assemble a screen. Feature components should own reusable pieces of that screen. Shared UI components should contain styling and behavior that can be reused across features.

## 2. How the project starts

### Important setup files

- [`package.json`](../package.json) defines dependencies and commands. The package manager is Bun; `bun.lock` records exact resolved dependency versions.
- [`app.json`](../app.json) configures the Expo app name, URL scheme, icons, native package ID, plugins, and platform settings.
- [`app/_layout.tsx`](../app/_layout.tsx) is the root navigator. It creates the bottom tabs and applies the theme and status bar.
- [`metro.config.js`](../metro.config.js) connects Metro, the JavaScript bundler, to Uniwind and [`global.css`](../global.css).
- [`tsconfig.json`](../tsconfig.json) enables strict TypeScript and the `@/` import alias. For example, `@/components/ui/text` points to `components/ui/text.tsx`.
- [`eas.json`](../eas.json) defines cloud build profiles for development, preview, and production.

### Run the app

```bash
bun install        # install dependencies from bun.lock
bun run dev        # start Expo with a cleared Metro cache
bun run android    # start Expo and open Android, if an emulator is available
bun run ios        # start Expo and open iOS, if an iOS simulator is available
bun run web        # start the web target
```

For a phone, open the development server in Expo Go and scan its QR code. Keep the phone and computer reachable on the same network, or choose a tunnel in Expo when local networking prevents the phone from connecting.

Use Expo Go for a quick development loop when the packages you need are included in Expo Go. If you add a native module that Expo Go does not contain, make a development build and install that on the phone. A JavaScript reload cannot add native code to Expo Go.

For a store-like Android check, use the `preview` profile in `eas.json`:

```bash
bunx eas-cli@latest login
bunx eas-cli@latest build --platform android --profile preview
```

EAS builds the native app remotely. A preview build is closer to the app users will run than Expo's development mode, which includes developer tooling and can feel slower. You do not need to type `@latest` every time if EAS CLI is installed locally, but `bunx eas-cli@latest` runs the requested version without relying on a global install.

### Bootstrap another app with this stack

This repository was created with the React Native Reusables CLI and the **Minimal (Uniwind)** template. The original command is recorded in [`README.md`](../README.md):

```bash
npx @react-native-reusables/cli@latest init
```

Choose the Expo / Minimal (Uniwind) option when prompted. Then:

1. Install the generated dependencies with the package manager you choose. If using Bun, use `bun install` and keep the generated `bun.lock` committed.
2. Start the generated app with its dev script and verify it in Expo Go before adding libraries.
3. Confirm the root route and theme compile, then set the real app name, URL scheme, and iOS/Android identifiers in `app.json`.
4. Add routes in small steps. Keep a screen working before adding the next native dependency.
5. Use `bunx expo install <package>` for Expo/native packages where Expo needs to choose an SDK-compatible version. Check whether the package works in Expo Go or needs a development build.
6. Initialize EAS when you are ready for a device install or release build; keep the build profiles in `eas.json`.

The CLI's prompts and template names can change. If it no longer offers the same template, check the current CLI instructions and recreate the same essentials: Expo Router, Uniwind, the RNR base components, theme tokens, and a simple root navigator.

## 3. Routes, tabs, and stacks

Expo Router is file-based: a screen file is also a route. `_layout.tsx` files configure the navigator around their child routes.

Current navigation:

```text
app/_layout.tsx                 Bottom tabs: Calendar, Groups, Plans, You
├── calendar.tsx                Calendar tab screen
├── groups/_layout.tsx          Stack belonging to Groups tab
│   ├── groups/index.tsx        Group list (/groups)
│   └── groups/[groupId].tsx    Group details (/groups/<groupId>)
└── plans/_layout.tsx           Stack belonging to Plans tab
    ├── plans/index.tsx         Plans list (/plans)
    └── plans/propose.tsx       Proposal form (/plans/propose)
```

A folder's `index.tsx` is its default screen. A dynamic filename such as `[groupId].tsx` receives a value from the URL. A nested `_layout.tsx` gives that section its own navigator. That is how a tab can keep its place while opening a detail or create screen on top.

Examples from the project:

```tsx
// Push a screen on top of the current tab's stack.
router.push('/plans/propose');

// Push a dynamic group-details route.
router.push({ pathname: '/groups/[groupId]', params: { groupId } });

// In a custom back control, use router.back() when a previous screen exists.
// Use router.replace('/groups') as a safe fallback for a deep link with no history.
```

Use `push` when the user should be able to go back to the current screen, `replace` when the current route should not remain in history, and `back` for a back action. Avoid adding a stack around every single tab screen: add one when that tab needs a real flow such as list → detail or list → create.

When adding or moving route files, restart Expo if Metro still shows the old route tree. Expo generates typed route information from the files; stale generated route types can also make a new valid route look like a TypeScript error until the route list refreshes.

## 4. How to make a component

### Choose the right home

- A component used only by one feature belongs in its feature folder: `components/calendar/`, `components/groups/`, `components/plans/`, or `components/you/`.
- A component used across features belongs in `components/ui/`, or another clearly shared folder.
- A file in `app/` is a route entry, not a general component library. Keep route files small and export a default screen component.
- Put data types and state actions in `lib/` when they are shared or form part of the app's data model.

Examples:

- `components/plans/plan-card.tsx` draws one plan row.
- `components/plans/plan-list.tsx` selects and displays a list of plans.
- `components/ui/button.tsx` defines shared button styles and variants.
- `app/plans/propose.tsx` is the URL/route entry for the proposal flow.

### A reliable component recipe

1. Decide the component's one job. For example, `PlanCard` displays one plan; it does not fetch or create plans.
2. Define its inputs as props and use the model's TypeScript type.
3. Render with React Native primitives and shared UI components.
4. Send user actions upward with callbacks such as `onPress` or `onChange`.
5. Keep state at the lowest level that needs it. If two parts need the same state, move it to their closest shared parent or to the store.
6. Make interactive controls accessible: set a role, a useful label, selected/disabled state, and a comfortable touch target.

For example:

```tsx
function PlanCard({ plan, groupName, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${plan.title}`}
      onPress={onPress}>
      <Card>
        <Text>{plan.title}</Text>
        <Text>{groupName}</Text>
      </Card>
    </Pressable>
  );
}
```

A screen can then compose `<PlanCard />` many times without duplicating its layout. Use a stable ID as the React `key` when rendering a collection; do not use the item's array position if the collection can change order.

## 5. React Native building blocks

React Native is not HTML inside a phone. Use React Native components rather than browser tags:

| Need | React Native component | Typical use |
|---|---|---|
| Layout | `View` | Rows, columns, card contents, screen sections |
| Text | `Text` | Labels, titles, paragraphs |
| Tap/gesture | `Pressable` | Buttons, cards, selectable chips |
| Text entry | `TextInput` | Names, search, editable values |
| Small scrolling page | `ScrollView` | A few sections that scroll together |
| Long or growing data | `FlatList` | Virtualized rows; only nearby items render at a time |
| Image | `Image` | Local or remote raster images |

A `ScrollView` creates all its children at once. It suits the mixed, finite sections on the Calendar and You screens. For a list that can grow, prefer `FlatList`; it virtualizes rows and is already used by the Groups and Plans lists. Do not put a long `FlatList` inside a vertical `ScrollView` unless there is a deliberate reason; the two scroll containers often fight over gestures and sizing. FlashList is an option only if profiling shows `FlatList` is not enough. Skia is for custom drawing and graphics, not normal forms, cards, or navigation.

A `TextInput` opens a keyboard. If the value is a date, time, color, or fixed choice, a pressable field with a picker is usually a better interaction. In this proposal form, the From/To fields are pressable and use Expo UI's date picker; the visible field stays styled with Uniwind.

## 6. Styling and the UI libraries

### One design system

Use the semantic classes in Uniwind (`bg-background`, `text-foreground`, `border-border`, `bg-card`, `text-muted-foreground`) instead of scattering raw colors throughout screens. The light and dark Nord palettes live in [`global.css`](../global.css) and [`lib/theme.ts`](../lib/theme.ts). If a color or shape is used more than once, prefer a shared token or component over a one-off value.

React Native Reusables is not a remote component runtime. Its component implementations are checked into `components/ui/`, so you can read and customize them. Use the existing `Button`, `Card`, `Text`, `Checkbox`, and related pieces before creating another version. Add only the primitives the feature needs; installing every available UI primitive makes maintenance noisier without improving a screen.

### React Native vs Expo UI

Use React Native + Uniwind for the app's main layout and controls that need a consistent branded appearance. Use Expo UI selectively when the operating system interaction is valuable, such as a date picker. Expo UI bridges native SwiftUI on iOS or Jetpack Compose on Android through React components; using one native control does not mean the whole app is written in SwiftUI or Compose. The native control may differ slightly between platforms by design. Keep its surrounding field, spacing, and colors within the app's visual system.

## 7. State and data

There are three useful state homes:

### Local screen state: `useState`

Use local state for temporary choices that only matter on the current screen: the selected week/month view, an open modal, or unfinished form input. Calendar view selection and the proposal draft form currently use local state. Navigating away or reloading can discard it.

### Shared in-memory state: Zustand

Use Zustand when multiple components/screens need the same data or actions. A store is a hook, so components subscribe to exactly the values they use:

```tsx
const todos = useTodoStore((state) => state.todos);
const toggleTodo = useTodoStore((state) => state.toggleTodo);
```

The store contains state and actions; the UI reads it and calls actions. Do not make a new store for every component or for a value used only in one screen. Zustand state in this app is in memory: it does not persist after a full app reload, and it is not a backend.

Current stores:

- [`lib/group-store.ts`](../lib/group-store.ts): mock groups, members, memberships, group invites, group-level plan summaries, votes, and visibility updates. Group creation adds the creator's membership and a mock invite code.
- [`lib/plan-store.ts`](../lib/plan-store.ts): legacy mock plans, slots, and responses; the Plans screens use the authenticated API queries.
- [`lib/todo-queries.ts`](../lib/todo-queries.ts): authenticated to-do list and create/update/delete mutations. `lib/todos-api.ts` defines the backend contract.
- [`lib/availability-queries.ts`](../lib/availability-queries.ts): authenticated weekly busy-block read and replacement. `lib/availability-api.ts` defines the request and response types.
- [`lib/event-store.ts`](../lib/event-store.ts): legacy sample calendar events; calendar screens use `lib/calendar-queries.ts` for server data.

### Derived values

Counts and labels that can be calculated from existing data should usually be calculated while rendering or in a small helper, rather than stored a second time. For example, the Plans screen counts open plans from their statuses. Duplicate copies of the same fact can get out of sync.

### Dates and persistence

For scheduling, be clear whether a value is a **date** (a calendar day, like `2026-11-23`) or a **date-time** (a precise instant, stored as an ISO timestamp). A date-only value should not casually be converted through UTC timestamps; timezone conversions can shift it to the previous or next day. Keep picker values as `Date` objects while editing, then convert deliberately at the data boundary. The current proposal form only keeps its picker values in local screen state; no plan is saved yet.

### Current prototype boundaries

- The Calendar's selected date and week/month view are local UI state. Events are fetched for the selected day; to-dos are fetched as an independent list.
- Event sample objects currently have a display time, not a full date/time relation.
- Plans and group plan summaries are represented in two stores. Before adding backend behavior, decide on one canonical Plan model and derive group summaries from it.
- Group creation, invites, membership, plan proposals, voting, confirmation, personal events, to-dos, and weekly busy blocks use the API when signed in and configured.
- Invite acceptance supports the backend invite code/link flow. External calendar import, push notifications, and widget behavior remain placeholders.
- Group, plan, calendar event, to-do, and recurring weekly availability flows use the authenticated API. The old Zustand group, plan, event, todo, and availability stores remain as prototype data and should not be treated as authoritative for those connected flows.

As the app grows, keep stable IDs and explicit models. A future backend layer can load and save these models; screens should not need to know the database details.

## 8. Performance and when to optimize

Start simple, then measure. `useMemo` and `useCallback` are not default requirements. They add complexity and usually help only when expensive work or unnecessary renders have been identified. Use Zustand selectors to subscribe narrowly, stable keys in lists, and `FlatList` when the list can grow. Keep row components reasonably small.

Animation is for visual feedback, not for hiding slow work. Reanimated is appropriate for smooth gesture/transition animations; it is not required for every view change. Compare performance on a preview/release-like build and a real device, because Expo development mode includes extra work.

## 9. A repeatable workflow for a new feature

1. **Describe the user flow.** List the screens, actions, empty states, error states, and back behavior.
2. **Sketch the data.** Name entities and IDs, define how they relate, and decide which values are private or shared.
3. **Choose state ownership.** Local `useState` for temporary screen choices; Zustand for shared in-memory app data; a backend/persistence layer when the data must survive reloads or sync between users.
4. **Create routes.** Add files under `app/`; add a nested `_layout.tsx` only if the section needs its own stack or tabs.
5. **Build feature components.** Put reusable parts in `components/<feature>/`; pass typed props and callbacks. Reuse `components/ui/` for shared styling.
6. **Connect the screen.** Keep the route entry small. Read state with selectors and call store actions from event handlers.
7. **Handle interaction states.** Loading, empty, validation, keyboard, focus, disabled controls, and cancel/back paths are part of the feature.
8. **Check both platforms.** Verify Expo Go or a development build as appropriate, then test a preview build on a real phone. Watch for Android/iOS native differences.
9. **Typecheck and review the diff.** Fix new errors, inspect every changed file, and make a focused commit with a feature-oriented message.

This project does not currently define a test or typecheck script in `package.json`. During development, the TypeScript command used here is:

```bash
bunx tsc --noEmit --ignoreDeprecations 6.0
```

It currently reports the existing `Tabs.initialRouteName` type error noted below. Add clear `typecheck` and test scripts when you decide to make those checks part of the project's normal workflow.

## 10. Things to keep in mind in this repo

- The Expo Router root currently has a TypeScript complaint around `Tabs.initialRouteName` in `app/_layout.tsx`; this guide does not change that code. Check the installed Expo Router type for the version in use before carrying that prop into a new app.
- The app metadata and package name still use `minimal`; set a real app name, slug, scheme, and platform IDs when preparing a public release.
- Some early mock models and labels will need cleanup before connecting real accounts/data. Treat them as UI scaffolding, not permanent API contracts.
- `app/` is for route files and layouts. Feature behavior belongs in feature components or state modules; styling and generic interaction belongs in shared UI components.

## Official references

- [Expo Router: navigation layouts](https://docs.expo.dev/router/basics/navigation-layouts/)
- [Expo Router: navigation](https://docs.expo.dev/router/basics/navigation/)
- [Expo Router: common patterns, including stacks inside tabs](https://docs.expo.dev/router/basics/common-navigation-patterns/)
- [React Native: core components](https://reactnative.dev/docs/components-and-apis)
- [React Native: ScrollView](https://reactnative.dev/docs/scrollview)
- [React Native: FlatList](https://reactnative.dev/docs/flatlist)
- [React Native: performance](https://reactnative.dev/docs/performance)
- [Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/)
- [Zustand: introduction](https://zustand.docs.pmnd.rs/learn/getting-started/introduction.html)
- [React Native Reusables](https://reactnativereusables.com/)
- [Uniwind](https://docs.uniwind.dev/)
