# AGENTS.md

This guide is for coding agents working in this repository.

## 1) Project Mission

`@inertia-vuetify/notifications` renders [Inertia Notifications](https://github.com/inertiaui/notifications) by Pascal Baljet with Vuetify: toasts, a notification center, a notifications page, preferences and Web Push.

The Laravel package and the browser logic are upstream's. We depend on its headless npm package `@inertiaui/notifications-vue` (stores, composables, `initNotifications()`) and replace its Tailwind components with Vuetify ones. We own no backend and no store.

Primary goals:
- Same component names, props and slots as upstream where they make sense, so upstream's docs stay the reference. `README.md` lists every difference.
- No Tailwind CSS and no stylesheet of our own: Vuetify components, theme colors and inline styles only.
- Preserve strict TypeScript safety.

## 2) Repository Layout

- `src/`: package source code
  - `src/index.ts`: package exports: our components, plus named re-exports of upstream's headless API and types
  - `src/components/`: the public components: `Toaster`, `NotificationCenter`, `NotificationList`, `NotificationItem`, `NotificationPreferences`
  - `src/toaster/`: one toast as a `VSnackbar`
  - `src/inbox/`: what the center and the list share: the list itself (`useInboxList.ts`), which the header, item groups and selection bar take as their `list` prop, the snooze menu, DOM behaviour (`behavior.ts`), pure helpers (`helpers.ts`)
  - `src/preferences/`: pure helpers for the hours editor and the push device control
  - `src/icons.ts`: built-in icons by upstream's icon names
  - `src/support/`: text helpers, with `translator()` for the `labels` props, and `IconButton`, the icon button with a tooltip
- `src/lang.ts`: the `./lang` entry point: the toast texts, one named export per locale
- `tests/`: vitest suites against the real upstream package; `tests/support/` has the Vuetify mount helper and a fake Inertia backend
- `dist/`: build output, not in git: `npm run build` writes it, which the demo needs first
- `demo-app/`: Laravel + Inertia + Vuetify demo with upstream's Composer package, used for real behavior validation
- `demo-app/vendor/inertiaui/notifications/`: upstream's source (`js/`, `vue/src/`) and docs (`resources/boost/skills/*/references/`). Read it before changing behaviour we mirror.
- `README.md`: public documentation (must stay in sync with API behavior)
- `DEVELOPMENT.md`: local development workflow notes
- `.github/workflows/`: CI with a weekly job against the newest upstream release, and release-please + npm publish automation

## 3) Stack and Compatibility

- Package: TypeScript + Vue 3 + Vite library mode
- Peer deps: `vue` ^3.5, `vuetify` ^4, `@inertiajs/vue3` ^3.11, `@inertiaui/notifications-vue` ^1.1.2
- Upstream is a peer and external to the build, never bundled: its stores are module singletons that the app and our components must share. For the same reason the demo's Vite config dedupes it.
- Build output: ESM (`dist/index.js`) and bundled declarations (`dist/index.d.ts`)
- TypeScript stays on 6.x: TypeScript 7 drops the JS compiler API that `vue-tsc`, `vite-plugin-dts`/api-extractor, and `typescript-eslint` need.

## 4) Core Architecture

### 4.1 What upstream owns and what we own

Upstream owns state and timing: the toast store (timers, limit, replace-by-id, actions), the flash receiver, the inbox store (loading, mutations with rollback, counts, real-time), preferences and push. Our components read snapshots and call store methods.

Upstream keeps its interaction code internal, so we rebuild it: toast stacking and focus, the panel, seen-tracking, the "N new" pill, list keyboard navigation, selection, the hours editor. Where a helper follows upstream's source, a comment says so; keep those in step when upstream changes them.

### 4.2 Toaster

- Each toast is a real `VSnackbar` with `timeout="-1"`: upstream's store closes toasts. `Toaster.vue` computes the stack offsets itself, since `VSnackbarQueue` cannot be driven by an external store.
- Each toast sets its own `z-index` from its queue position, far above Vuetify's overlay stack: the stack sets an overlay's z-index once, when it opens, so the toasts' order would depend on when they opened. A `z-index` attribute on the `Toaster` replaces the base. The snackbar's own `z-index` prop stays low: up to Vuetify 4.2 snackbars are entries of the overlay stack, and a dialog opened later would be placed above a high prop.
- A toast stops Tab and Escape `keydown` from propagating: Vuetify's dialog focus trap listens on `document`, and overlays close on Escape from `window`. While a dialog is open, a toast wraps Tab inside itself, except one with `dismissible: false`: Escape does not close it, so wrapping would trap the keyboard.
- Announcements go through two visually hidden live regions teleported to the body, not through the snackbars. Screen readers miss text that comes with its region or is replaced right away, so messages wait and are joined, as upstream's announcer does.
- Focus in a toast pauses every timer. So a mouse that dismisses a toast must not move focus to the next one, while a key or a finger does.

### 4.3 Notification center and list

- An option of both lists goes into `InboxListProps`, and reaches the notifications through `itemProps` in `ItemGroup.vue`, whose result a custom `item` slot receives too.
- `IconButton` mounts its tooltip on the first hover or focus: a mounted overlay per button is what made opening the panel slow.
- The panel is a `VMenu` with `role="dialog"` and `close-on-content-click` off. Menus inside it also turn that off and close themselves, because a content click in a child menu closes its parent menus. They also focus their button before they run a choice: Vuetify returns no focus to a button inside another overlay, and `keepFocus` only follows focus in the list.
- Vuetify's menu treats a click on a toast as a click outside. The panel ignores a close while the latest input was on a toast, since Vuetify asks later and without the event; an application's own menus still close.
- `NotificationCenter` calls `inboxStore.opened()` and `closed()` in pairs, also on unmount, with `markAllAsSeen: false`. `trackSeen` marks what was visible for a second, in batches.
- Arrivals while the list is scrolled are held behind the "N new" pill (`holdArrivals`).
- `NotificationList` renders the page prop through Inertia's `<InfiniteScroll>` and merges it with the store (`listItems`).
- Links from notification data go through `safeHref`.

### 4.4 Preferences

`NotificationPreferences.vue` renders `usePreferences()` and `usePush()`. Edits to notification hours go through the pure `editHours`, and the push control through `pushDeviceView`, which has one view per device state.

### 4.5 Public API surface

From `src/index.ts`: the five components, the types of what their slots and custom components receive (`NotificationItemProps`, `ToastComponentProps`, the `NotificationCenter…Props` and `NotificationListHeaderProps`), `defaultIcons` with the icon types, and upstream's headless API and types by name. Never `export *` from upstream: that would export its Tailwind components.

Keep this surface stable unless explicitly changing a major/minor API contract.

## 5) Development Commands

From repository root:
- `npm run dev`: watch build for package
- `npm run typecheck`: type-check package
- `npm run build`: type-check + build package

From `demo-app/`:
- `npm run dev:full`: runs package watch build + demo Vite dev server
- `php artisan serve`: serves Laravel app
- `npm run build`: builds demo frontend

Typical local validation for package changes (Node 24, as in CI):
1. `npm run typecheck` (covers `src/`, `tests/`, and the Vite configs)
2. `npm test` (one file: `npx vitest run tests/helpers.test.ts`)
3. `npm run build` then `npm run lint:package` (publint + are-the-types-wrong on the packed output)
4. Manual demo check in `demo-app` for behavior-sensitive changes

## 6) Coding Standards

- Developed only by agents: optimize for searchable names, strict types, one way to do each thing, few layers and speed, not for human readability.
- Follow existing style per area (root package and demo app have different formatting conventions).
- Keep TypeScript strict; avoid `any` unless unavoidable for third-party type limitations.
- Do not weaken public types to bypass compile errors; fix root typing issues instead.
- Prefer explicit, readable transformations over clever abstractions.
- Keep package code side-effect free outside expected router event subscriptions.
- Do not hand-edit `dist/*`; regenerate via build.

## 7) Change Rules by File Type

- **A component's props, slots or events:** update `README.md` (its section and "Differences from the upstream components") and the demo page that shows it.
- **Behaviour in `src/inbox/behavior.ts` or `src/toaster/`:** jsdom has no layout, intersection or real focus order, so check it in the demo in a browser too.
- **Exports (`src/index.ts`):** build, then check `dist/index.d.ts` and `npm run lint:package`.
- **A peer range:** CI's `minimum` job runs the suite against the lowest versions and the weekly `upstream` job against the newest; keep the versions in `minimum` in step with `package.json`.

## 8) QA Checklist (Behavior)

For non-trivial changes, verify in the demo:
- Toasts flashed from Laravel, sent in a JSON response and shown from the browser appear once, and not again on back navigation
- A toast above an open `VDialog` stays clickable, keeps Tab inside, and Escape closes only the toast. One with `dismissible: false` lets Tab leave
- The bell's count and label follow the inbox; the panel opens as a dialog, and keyboard navigation and each action work
- A choice in a menu inside the panel leaves the panel open
- Actions the server's config does not offer show no control
- The notifications page loads more on scroll and its tabs and categories change the URL
- Preferences save and survive a reload; a rejected save rolls back
- Light and dark theme
- Demo SSR build renders, without hydration warnings

## 9) Documentation and API Sync

When behavior or contracts change, update in the same task:
- `README.md` usage/config/API sections
- Relevant demo snippets/pages if needed
- Any developer guidance (`DEVELOPMENT.md`) if workflow changed

Do not leave docs for later when user-visible behavior changes.

## 10) Release and Versioning Notes

- Releases are automated from `main` via release-please.
- Conventional commit style is expected for changelog quality.
- Do not manually publish to npm from local unless explicitly requested.
- Do not manually edit `CHANGELOG.md` or version for standard releases unless explicitly requested.

## 11) Safe Boundaries

- Prefer minimal, focused changes.
- Do not refactor unrelated demo-app code when touching package internals.
- Keep peer dependency expectations intact unless intentionally doing compatibility work.
- Treat this as a reusable library first, demo app second.

## 12) External Documentation Lookup

When you need framework/library API references (Vuetify, Inertia, Vue, Vite, Laravel integration details), use Context7 MCP if available, otherwise the official docs, to verify current behavior before implementing uncertain changes.
