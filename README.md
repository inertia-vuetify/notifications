# Inertia Vuetify Notifications

[![Latest Version on npm](https://img.shields.io/npm/v/@inertia-vuetify/notifications.svg?style=for-the-badge)](https://www.npmjs.com/package/@inertia-vuetify/notifications)
[![GitHub Tests Action Status](https://img.shields.io/github/actions/workflow/status/inertia-vuetify/notifications/ci.yml?branch=main&label=tests&style=for-the-badge)](https://github.com/inertia-vuetify/notifications/actions?query=workflow%3ACI+branch%3Amain)
[![Total Downloads](https://img.shields.io/npm/dt/@inertia-vuetify/notifications.svg?style=for-the-badge)](https://www.npmjs.com/package/@inertia-vuetify/notifications)

Vuetify components for [Inertia Notifications](https://inertiaui.com/inertia-notifications/docs) by Pascal Baljet: toasts, a notification center, a notifications page, notification preferences and Web Push for Laravel and Inertia, rendered with Vuetify in your app's theme. No Tailwind CSS needed.

![Toasts](./docs/screenshots/toasts.png)
![Notification center](./docs/screenshots/notification-center.png)

The Laravel package and the logic in the browser are Pascal's. This package replaces his Tailwind components with Vuetify ones that take the same props and slots, so [his documentation](https://inertiaui.com/inertia-notifications/docs) is the reference for everything on the server and for most of the browser side. This README covers the setup and [what differs](#differences-from-the-upstream-components).

| Component | What it shows |
| --- | --- |
| [`Toaster`](#toaster) | Toasts flashed from Laravel or shown from the browser, as stacked `VSnackbar`s |
| [`NotificationCenter`](#notificationcenter) | A bell with a badge that opens the user's notifications in a panel |
| [`NotificationList`](#notificationlist) | Every notification on a page of its own, with infinite scroll |
| [`NotificationItem`](#notificationitem) | One notification, for custom lists |
| [`NotificationPreferences`](#notificationpreferences) | Category and channel switches, digest frequency, notification hours, push on this device |

Upgrading from version 3? Read [Upgrading from 3.x](#upgrading-from-3x) first: flash keys such as `Inertia::flash('success', …)` no longer show anything.

## Requirements

- Laravel 12.14.1+ or 13 with PHP 8.3+, and `inertiajs/inertia-laravel` ^3.8
- `vue` ^3.5, `vuetify` ^4.0, `@inertiajs/vue3` ^3.11
- `@inertiaui/notifications-vue` ^1.1.2, with `inertiaui/notifications` at the same version on the server

The package is ESM only, like Vuetify 4 and Inertia 3.

## Installation

Install the Laravel package and follow [its installation guide](https://inertiaui.com/inertia-notifications/docs) for the server: the install command, the migrations, the `HasInbox` trait and `Route::inertiaNotifications()`.

```bash
composer require inertiaui/notifications
php artisan inertia-notifications:install
```

Then install the frontend packages. Skip the steps of the upstream guide that add its Tailwind theme or its Vue components.

```bash
npm install @inertia-vuetify/notifications @inertiaui/notifications-vue
```

`@inertiaui/notifications-vue` is a peer dependency, because its stores must exist once in your app. Keep its version in step with the Composer package.

## Setup

Call `initNotifications()` once in your app entry, before `createInertiaApp()`. It reads the toasts Laravel flashes, and with options it adds error toasts and polling or Laravel Echo for the notification center. Web Push follows the server's configuration. Its [options](https://inertiaui.com/inertia-notifications/docs) are upstream's.

```ts
// resources/js/app.ts
import { initNotifications } from '@inertia-vuetify/notifications'
import { createInertiaApp } from '@inertiajs/vue3'
import { createVuetify } from 'vuetify'

initNotifications({
  errorToasts: true,
  inbox: { poll: 15000, titleCount: true },
})

createInertiaApp({
  withApp(app) {
    app.use(createVuetify())
  },
})
```

Render the `Toaster` once, inside `VApp`, in a layout that stays mounted across visits. The bell goes wherever you want it, such as the app bar.

```vue
<script setup lang="ts">
import { NotificationCenter, Toaster } from '@inertia-vuetify/notifications'
</script>

<template>
  <v-app>
    <v-app-bar>
      <v-spacer />
      <NotificationCenter href="/notifications" />
    </v-app-bar>

    <v-main><slot /></v-main>

    <Toaster />
  </v-app>
</template>
```

Everything is imported from `@inertia-vuetify/notifications`: the components, and the headless API and types of `@inertiaui/notifications-vue` (`toast`, `initNotifications`, `useToasts`, `useNotifications`, `usePreferences`, `usePush`, `setTranslations`, `setIconResolver`, …).

The example is short because the demo uses the `@inertiajs/vite` plugin, which resolves pages by itself. Without it, pass `resolve` to `createInertiaApp()` as usual. How you load Vuetify's components and styles is up to your app.

### Translations

The package ships the texts of the toasts and the `Toaster` (the toast region's name, the dismiss button, the type words screen readers hear, the keyboard shortcut and the error toasts) in Czech, German, English, French, Italian and Lithuanian. `@inertia-vuetify/notifications/lang` exports one dictionary per language, named by its locale code. Pass your locale's to `setTranslations()` once, before `createInertiaApp()`, and again when the language changes:

```ts
import { setTranslations } from '@inertia-vuetify/notifications'
import * as lang from '@inertia-vuetify/notifications/lang'

setTranslations(lang[locale]) // 'cs' | 'de' | 'en' | 'fr' | 'it' | 'lt'
```

To bundle one language only, import it by name: `import { de } from '@inertia-vuetify/notifications/lang'`. The keys are upstream's, with its `:placeholder` syntax, and any key you set afterwards overrides them. `setTranslations()` is not reactive: after a switch at runtime, a `Toaster` that is already mounted keeps its region label in the old language, and a toast that is already shown keeps its texts until it next changes. The same goes for a mounted `NotificationCenter`, `NotificationList` or `NotificationPreferences`: each notification keeps its texts until it changes. Set the translations before these components mount, or remount them after switching, for example with `<Toaster :key="locale" />`. Each dictionary also has the `toast_type_default` and `toast_type_loading` keys, which are empty as upstream's are. The texts of the notification center and the preferences are not translated.

### Server-side rendering

On the server, `initNotifications()` starts nothing: no toasts, no polling, no listeners. The `Toaster` renders nothing until the page hydrates, the `NotificationCenter` renders its bell without a count, and the `NotificationList` renders the page's notifications.

What you configure with `initNotifications()`, `setTranslations()` and `setIconResolver()` lasts for the whole SSR process, not for one request. For text or icons that differ by request, such as by the user's language, use the `labels`, `icons` and `iconResolver` props.

Bundle this package into the SSR build like Vuetify itself, or Node imports Vuetify's CSS files and fails:

```ts
// vite.config.ts
ssr: { noExternal: ['vuetify', '@inertia-vuetify/notifications'] },
```

## Toaster

Flash toasts from Laravel, or show them from the browser:

```php
use InertiaUI\Notifications\Toast;
use InertiaUI\Notifications\ToastAction;

Toast::success('Profile saved')->description('Your changes are live.')->flash();

return back()->toast(
    Toast::make('Message archived')->action(ToastAction::make('Undo')->post(route('messages.restore')))
);
```

```ts
import { toast } from '@inertia-vuetify/notifications'

toast.success('Copied')
toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Could not save' })
```

Each toast is a Vuetify `VSnackbar`. The newest sits in front and the stack expands on hover or focus. Toasts are 400 pixels wide, or as wide as the screen on phones, unless you set `width`, `min-width` or `max-width` on the `Toaster` or for `VSnackbar` in Vuetify's defaults. Buttons move below a long text. Timers pause meanwhile, and F8 moves focus to the newest toast. Toasts stay above Vuetify's dialogs and menus and remain usable while one is open. While a dialog is open, Tab stays inside the focused toast and Escape closes it. A toast with `dismissible: false` lets Tab leave. A native `<dialog>` opened with `showModal()` covers them.

| Prop | Default | |
| --- | --- | --- |
| `position` | `'bottom-right'` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` or `bottom-right`. A toast's own `position` wins. |
| `name` | | Shows only toasts sent to this toaster with the `toaster` option |
| `visibleToasts` | `3` | How many toasts the collapsed stack shows |
| `expand` | `false` | Always show every toast at full height |
| `progress` | `false` | A bar that counts down the time left. Hidden for users who prefer reduced motion. |
| `gap` | `8` | Pixels between toasts |
| `colors` | | Vuetify colors by toast type, such as `{ deployment: 'deep-purple' }`. `success`, `info`, `warning` and `error` use the theme colors of the same name. |
| `icons` | | Vuetify icons by name: toast types, `dismiss`, and the names toasts use in their `icon` option |
| `iconResolver` | | Resolves the icons that `icons` does not have |
| `components` | | Components that render the toasts of a type, keyed by type. They receive `toast`, `dismiss` and `runAction`. |
| `hotkey` | `['F8']` | `KeyboardEvent.code` values and modifier names. `[]` disables it. |
| `label`, `dismissLabel`, `typeLabels` | | Text for screen readers, in place of the translations |

Slots: `toast` replaces the content of each toast (`{ toast, dismiss, runAction }`), and `icon` replaces its icon (`{ toast }`).

Other attributes go to each `VSnackbar`, so `<Toaster variant="tonal" rounded="lg" />` works, as do Vuetify's global defaults for `VSnackbar`. The Toaster sets `model-value`, `timeout`, `location`, `color`, `vertical`, `collapsed`, `queue-index`, `queue-gap` and `content-props` itself, so these have no effect. `z-index` sets the z-index of the newest toast (100000 by default); each older toast is one below it. A menu or dialog that you open from inside a custom toast needs a `z-index` above that, or it appears behind the toasts. The store decides when toasts close: set durations in `initNotifications()` or per toast.

## NotificationCenter

A bell button (`VBtn` with a `VBadge`) that opens a panel with the user's notifications: tabs, categories, grouping by thread, snoozing, archiving, muting, deleting, selecting several, pausing, and the actions of each notification. What it offers follows the server's `inbox` config. Notifications count as seen once they were visible for a second.

```vue
<NotificationCenter href="/notifications" count="unread" :max-count="9" />
```

| Prop | Default | |
| --- | --- | --- |
| `href` | | The URL of a page with every notification, which the panel then links to |
| `badge` | `'count'` | `count`, `dot` or `none` |
| `count` | `'unseen'` | Count the notifications the user has not seen yet, or every `unread` one |
| `maxCount` | `99` | Larger counts show as `99+` |
| `badgeColor` | `'error'` | Vuetify color of the badge |
| `location` | `'bottom end'` | Where the panel opens, as a Vuetify location |
| `width` | `420` | Width of the panel in pixels |
| `group` | `true` | Show the notifications of a thread as one, with a button for the others |
| `snooze` | | `(now: Date) => SnoozeOption[]`, in place of the built-in snooze times |
| `labels`, `locale`, `icons`, `iconResolver` | | As in upstream |

`v-model:open` opens and closes the panel. Events: `item-click` and `action`, both with a click event whose `preventDefault()` keeps the panel from acting. Slots: `trigger`, `badge`, `header`, `tab`, `item`, `empty`, `loading`, `error`, `footer`. Other attributes go to the bell `VBtn`.

Keyboard: J and K or the arrow keys move between notifications. U marks the focused one read or unread, E archives it, H snoozes it, X selects it, Enter opens it. When the focused notification or the selection bar leaves, focus stays in the list.

While notifications are selected, the selection bar takes the place of the panel's link to all notifications.

## NotificationList

The same list on a page of its own, loaded page by page with Inertia's `<InfiniteScroll>`. Its tabs and categories link to the page with `filter` and `category` query parameters.

```php
Route::get('/notifications', fn () => Inertia::render('Notifications', Inbox::page()));
```

```vue
<v-sheet border rounded="lg">
  <NotificationList data="notifications" />
</v-sheet>
```

The selection bar and the "new notifications" button stick to the viewport while the page scrolls. A wrapper that clips its content, such as `VCard`, keeps them from sticking, so use `VSheet` or give the card `style="overflow: visible"`.

Props: `data` (the page prop, required), `filter`, `category`, `buffer`, `manual`, `preserveUrl`, `group`, `snooze`, `maxCount`, `labels`, `locale`, `icons`, `iconResolver`. Events and the `item`, `empty` and `tab` slots are those of the `NotificationCenter`. The `header` slot receives the same props without `title`, `titleId` and `close`, which belong to the panel.

## NotificationItem

One notification, as both lists render it. Use it in the `item` slot to wrap the built-in item, or in a list of your own built on `useNotifications()`. The slot's props are the item's props:

```vue
<NotificationCenter>
  <template #item="props">
    <NotificationItem v-bind="props" :icons="{ invoice: 'mdi-receipt-text' }" />
  </template>
</NotificationCenter>
```

The keyboard shortcuts and the seen-tracking belong to the two lists, so a list of your own does not have them. The item checks the links of its notification itself: a URL that could run a script renders as plain text.

## NotificationPreferences

A table of categories and channels with `VSwitch`es, the digest frequency of each category, the notification hours, and push for this device with the user's other devices. It loads and saves through upstream's preferences endpoints, and shows what the server's `preferences`, `notification_hours` and `push` config offers. Where the table has no room, such as on a phone, each category shows its settings below each other. The days of the notification hours show while the hours are on. The component measures its own width for that, so it also works in a dialog or beside a sidebar.

```vue
<v-card>
  <NotificationPreferences />
</v-card>
```

Props: `labels`, `locale`, `color` (the Vuetify color of the switches, `primary` by default). Slots: `category`, `group`, `channel`, `empty`.

For Web Push, follow [upstream's guide](https://inertiaui.com/inertia-notifications/docs): VAPID keys, the service worker, a queue worker and HTTPS. The device control then shows once a channel of the preferences sends pushes and the browser supports them.

## Styling

The components use Vuetify components and your theme, and ship no CSS.

- **Colors** come from the theme: `primary` for selections and unread markers, `error` for the badge, and the `success`, `info`, `warning` and `error` colors for toasts. The `colors`, `color` and `badgeColor` props change them.
- **Vuetify defaults** apply to the components inside: `VSnackbar` for toasts, and `VBtn`, `VCard`, `VTabs`, `VChip`, `VSwitch`, `VSelect`, `VTextField` and so on elsewhere. Scope them with `VDefaultsProvider` to style one of our components only.
- **Icons** are Vuetify icon values: a name from your icon set (`'mdi-rocket'`), an alias (`'$success'`), SVG paths, or a component. Toast types and the dismiss button use Vuetify's aliases, so they follow your icon set. The rest are Material Design Icons as SVG paths, which render with any icon set and without an icon font. `defaultIcons` exports the built-in map. Its names are [upstream's icon names](https://inertiaui.com/inertia-notifications/docs), with `filter` added for the panel's categories, and without `spinner`: loading indicators are Vuetify's `VSkeletonLoader` and `VProgressCircular`. A loading toast shows an icon in its place when it has one, or when `icons.loading` is set.
- **Text** uses upstream's translations (the toast texts come in [six languages](#translations)): `setTranslations()` changes them for the whole app, and the `labels` props for one component.

## Differences from the upstream components

- No `classes` props and no `theme.css`. Style through Vuetify, as above.
- `icons` and `iconResolver` take and return Vuetify icon values where upstream takes Vue components (a component is a valid icon value). A name that nothing resolves is passed to your Vuetify icon set.
- The `Toaster` adds the `colors` and `gap` props, and passes other attributes to `VSnackbar`. It has no `aboveModals` prop: toasts always stay above Vuetify's dialogs, and not above native modal dialogs. Toasts dismiss on a vertical touch swipe, the way `VSnackbar` does.
- The `NotificationCenter` has `location` (a Vuetify location) in place of `placement`, and adds `width` and `badgeColor`. The panel is a `VMenu`. On narrow screens it stays a menu and does not become a bottom sheet.
- The panel has its categories in a menu beside Mark all as read, and shows a chosen one as a chip. With a `header` slot, which replaces that line, and on a page, they are a row of chips.
- On phones, the tabs and the chips of the categories each stay on one line that a finger scrolls sideways, without arrows. The checkbox of a notification is below its avatar there, so the text gets the width.
- The controls of a notification always show, next to its time, where upstream shows them on hover. Snooze times and the selection's snooze times open in a menu.
- The `NotificationPreferences` component adds the `color` prop.
- The `PauseOption` of the `header` slot adds `time`, the formatted end of the pause, to upstream's `label` and `preset`.
- When every loaded notification left the panel, such as after archiving them all, and the server has more, the panel loads the next ones. Upstream shows its empty state.

Most data attributes (`data-inbox-item`, `data-inbox-id`, `data-toast-id`, `data-inbox-bell`, …) match upstream's, so most selectors in tests carry over. These differ: a toast has `data-toast-type` (upstream: `data-type`) and no `data-state` or `data-dismissible`, the countdown bar is `data-toast-countdown` (upstream: `data-toast-progress`), and `data-inbox-select` is on the wrapper of the checkbox, with the `input` inside.

## Upgrading from 3.x

Version 4 is a rewrite on top of Inertia Notifications. The v3 API is gone.

1. **Install the server package.** v3 needed none. v4 needs `inertiaui/notifications` (see [Installation](#installation)). You need the migrations only for the notification center and the preferences, not for toasts.
2. **Replace flash keys with toasts.** Nothing reads `success`, `error`, `warning`, `info` or `notification` flash keys any more.

   ```php
   // Before
   Inertia::flash('success', 'Item saved');
   Inertia::flash('notification', ['message' => 'Archived', 'type' => 'info', 'timeout' => 8000]);

   // After
   Toast::success('Item saved')->flash();
   Toast::info('Archived')->duration(8000)->flash();
   ```

3. **Replace the plugin with `initNotifications()`.** Remove `app.use(inertiaVuetifyNotifications(…))` and call `initNotifications()` before `createInertiaApp()`. `defaults.location` became the `Toaster`'s `position` prop: v3 showed notifications at `top` by default, which is `position="top-center"`, while the `Toaster` defaults to `bottom-right`. `defaults.timeout` became `initNotifications({ duration })`.
4. **Replace `<NotificationProvider />` with `<Toaster />`.**
5. **Replace actions.** Named actions with `useNotificationAction()` become toast actions: a URL (`->action('Undo', $url)`, or `ToastAction::make('Undo')->post($url)`), or an event your code listens for. In the browser, pass `onClick`.

   ```php
   Toast::make('Message archived')->action(ToastAction::make('Undo')->event('message:restore', ['id' => 5]))->flash();
   ```

6. **Replace `useNotifications().notify()` with `toast()`.** `useNotifications` now is upstream's composable for the notification center.
7. **Remove the type augmentation** for the v3 flash keys, and any imports of `NOTIFICATION_META`, `NotificationProvider` or the v3 types.

`router.flash('success', …)` in the browser becomes `toast.success(…)`.

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md). The demo app in `demo-app/` shows every component against a real Laravel backend.

## License

MIT. Parts of the list and preferences behaviour follow the source of [`inertiaui/notifications`](https://github.com/inertiaui/notifications) (MIT, © Pascal Baljet).
