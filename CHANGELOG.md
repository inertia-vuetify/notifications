# Changelog

## [4.2.0](https://github.com/inertia-vuetify/notifications/compare/v4.1.0...v4.2.0) (2026-12-30)


### Features

* **inbox:** choose the panel's category from a filter menu, and scroll tabs by finger on phones ([ecedef0](https://github.com/inertia-vuetify/notifications/commit/ecedef07b56b46cfbb65f7d9735976722aaffee4))
* **inbox:** fit more notifications on wide pages and give their text more room on phones ([4ff7bcb](https://github.com/inertia-vuetify/notifications/commit/4ff7bcb54eaa68e533c33941cd500e37e0e9ea76))
* **inbox:** show placeholders while the panel loads, and an icon with empty and failed lists ([a45d1e3](https://github.com/inertia-vuetify/notifications/commit/a45d1e3237f80600f2df17a4ec74daec714422a1))
* **inbox:** show the selection bar in place of the panel's footer link, in the primary color ([8df7490](https://github.com/inertia-vuetify/notifications/commit/8df749072019662cf5c36656230df6671335a00f))
* **preferences:** show the settings below each other on phones and in narrow containers ([b2e737d](https://github.com/inertia-vuetify/notifications/commit/b2e737d60dc80246449fa29a53fd44d7acd57287))
* **toaster:** give toasts one width, the full width on phones, and move buttons below a long text ([27f87cc](https://github.com/inertia-vuetify/notifications/commit/27f87cc1671e6b0e38d367a57b7b050fc84e65d1))
* visual refresh of toasts, notification center and preferences ([e86acf5](https://github.com/inertia-vuetify/notifications/commit/e86acf5da51141a931aa7931a3877dc70d0546d8))

## [4.1.0](https://github.com/inertia-vuetify/notifications/compare/v4.0.0...v4.1.0) (2026-12-27)


### Features

* ship translations for the toast strings ([f2c7c82](https://github.com/inertia-vuetify/notifications/commit/f2c7c82a611974bca54c97c63efd4e335db95d77))


### Bug Fixes

* **inbox:** keep keyboard focus after resuming below a custom header ([bad790d](https://github.com/inertia-vuetify/notifications/commit/bad790df99cc58eb7955be312b7728781210d4fd))
* **inbox:** keep keyboard focus in the list when the selection bar leaves ([aff3796](https://github.com/inertia-vuetify/notifications/commit/aff379614760500cb8ecd140114a1b3596b11e91))
* **inbox:** keep keyboard focus in the list when the selection bar leaves ([3d7c293](https://github.com/inertia-vuetify/notifications/commit/3d7c293565f259bc79f7b8c09475987374afd3c2)), refs [#19](https://github.com/inertia-vuetify/notifications/issues/19)
* **inbox:** keep the panel open and keyboard focus inside it ([932c67a](https://github.com/inertia-vuetify/notifications/commit/932c67a8eeffa51b3430842444c2fe9502b303fe))
* **inbox:** keep the panel open when a toast is clicked from any state ([6124454](https://github.com/inertia-vuetify/notifications/commit/6124454de12524eef354f388358d57591c57e5c0))
* keep focus return, announcements and tooltip defaults as they were ([c453c4e](https://github.com/inertia-vuetify/notifications/commit/c453c4eeece21c0efc2c76911ea34632a3ee4513))
* **preferences:** show the saved time again when a time field is cleared ([c67f138](https://github.com/inertia-vuetify/notifications/commit/c67f1381bc6791c63e6949bf607bd026b8c11edf))
* **toaster:** keep a closing toast's stacking position while it fades ([1b34c6c](https://github.com/inertia-vuetify/notifications/commit/1b34c6ce706d69feef9f7c58df8b6c8a7d89ccec))
* **toaster:** keep Tab inside a toast while a dialog is open ([f8d5898](https://github.com/inertia-vuetify/notifications/commit/f8d589874adbf42021fdbebf2727fe9129996ba4))
* **toaster:** keep Tab inside a toast while a dialog is open ([2bc0742](https://github.com/inertia-vuetify/notifications/commit/2bc07426a976ba9f1cf93c407df7db28ba412f85))
* **toaster:** keep the newest toast on top while a dialog is open ([0f5ebc1](https://github.com/inertia-vuetify/notifications/commit/0f5ebc182c9dccf0fe67f2fdacf889eb2c6c4f7c)), refs [#15](https://github.com/inertia-vuetify/notifications/issues/15)
* **toaster:** keep the snackbar's own z-index low ([22b0a82](https://github.com/inertia-vuetify/notifications/commit/22b0a82a812aecdf6ad159813627c7910975edc7))
* **toaster:** keep timers, focus, stacking and announcements right while toasts close and arrive ([4ae6c48](https://github.com/inertia-vuetify/notifications/commit/4ae6c48949bcfe261dd0443ab275611867d1d386))
* **toaster:** place overlays opened in a toast above it and honor z-index ([d1876d3](https://github.com/inertia-vuetify/notifications/commit/d1876d39228d7d220cc5ff911452da580987b776))
* **toaster:** resume the timers when the hovered toast closes ([27905db](https://github.com/inertia-vuetify/notifications/commit/27905db00f7474b336d50219cbfe5f0ffa0c8474))


### Performance Improvements

* **inbox:** mount tooltips on demand, with one icon button and one snooze menu ([b706cfb](https://github.com/inertia-vuetify/notifications/commit/b706cfbddb254ac65a424f5923c681a55b13d5e1))
* **inbox:** render only the notifications that a selection or change concerns ([9b06d9e](https://github.com/inertia-vuetify/notifications/commit/9b06d9e8161d158addaacb7cc60d83602fad99be))

## [4.0.0](https://github.com/inertia-vuetify/notifications/compare/v3.0.0...v4.0.0) (2026-12-15)


### ⚠ BREAKING CHANGES

* the v3 API is removed: the inertiaVuetifyNotifications plugin, NotificationProvider, useNotifications, useNotificationAction and all v3 types. Plain flash keys such as Inertia::flash('success') are no longer shown; send toasts with upstream's Toast class. Apps must install inertiaui/notifications (Composer) and @inertiaui/notifications-vue, and call initNotifications() once. Peers are now @inertiajs/vue3 ^3.11 and vuetify ^4. See the upgrade guide in README.md.

### Features

* render Inertia Notifications with Vuetify ([3a5b91b](https://github.com/inertia-vuetify/notifications/commit/3a5b91bc6405629de4cfa546ea9605938aef49c2))

## [3.0.0](https://github.com/inertia-vuetify/notifications/compare/v2.0.1...v3.0.0) (2026-10-28)


### ⚠ BREAKING CHANGES

* requires @inertiajs/vue3 ^3; the CommonJS build was removed.

### Features

* support Inertia 3 and ship ESM only ([2e13fa0](https://github.com/inertia-vuetify/notifications/commit/2e13fa089582c1d9cad85e53de90dccd1d04b5a2))

## [2.0.1](https://github.com/inertia-vuetify/notifications/compare/v2.0.0...v2.0.1) (2026-10-06)


### Bug Fixes

* harden vuetify 4 notification support ([bef1fd8](https://github.com/inertia-vuetify/notifications/commit/bef1fd89884dc9c8528ccca06b804c71e904eecd))
* prevent retained flash notifications from replaying and refresh dependencies ([6d58753](https://github.com/inertia-vuetify/notifications/commit/6d58753e9668e6cd495239ccf80557d49c66b76d))

## [2.0.0](https://github.com/inertia-vuetify/notifications/compare/v1.2.0...v2.0.0) (2026-03-03)


### ⚠ BREAKING CHANGES

* vuetfiy 4 support

### Features

* vuetfiy 4 support ([86e68b8](https://github.com/inertia-vuetify/notifications/commit/86e68b8dad488e7ffe81f855f967b7817394f097))

## [1.2.0](https://github.com/inertia-vuetify/notifications/compare/v1.1.0...v1.2.0) (2025-12-30)


### Features

* add Inertia flash event support for client-side notifications ([03bac07](https://github.com/inertia-vuetify/notifications/commit/03bac07c138490d46a95ea01ca6414d4b7b4be76))


### Bug Fixes

* **demo-app:** update default notification location to 'top' ([0ecec46](https://github.com/inertia-vuetify/notifications/commit/0ecec469f7903007e50e442c466b7dcfd33c2d90))
* update default notification location to 'top middle' ([24874d7](https://github.com/inertia-vuetify/notifications/commit/24874d7eabc2af0123732251d6c1a04d0a48516e))
* update default notification location to 'top' ([e87c44c](https://github.com/inertia-vuetify/notifications/commit/e87c44ca4f92567a70f42aad316cc0fe961e1d6c))

## [1.1.0](https://github.com/inertia-vuetify/notifications/compare/v1.0.3...v1.1.0) (2025-12-29)


### Features

* add demo app ([81c80f5](https://github.com/inertia-vuetify/notifications/commit/81c80f5fcd4494c5fe50452068e0037691c855e0))
* **demo-app:** add Laravel Boost configuration and notification features to demo app ([5c37748](https://github.com/inertia-vuetify/notifications/commit/5c37748d000298d1a7897650bbd8a4755af4ddeb))
* **demo-app:** integrate Vuetify into demo app, update dependencies, and create demo page ([85c5e00](https://github.com/inertia-vuetify/notifications/commit/85c5e00937565eaa9af2a2d793901f23e5695680))
* update notification positioning and refactor notification context to use refs for reactive queue ([26cac30](https://github.com/inertia-vuetify/notifications/commit/26cac30e90aa258436dcd22cfe35aa5758f1b64b))


### Bug Fixes

* **NotificationProvider:** add close icon to closable notification button ([9dc3937](https://github.com/inertia-vuetify/notifications/commit/9dc3937c5cb079d0896a720a3491f3a2ad27d6eb))
* resolve merge conflict in package.json ([89af442](https://github.com/inertia-vuetify/notifications/commit/89af442d31afaf392efeecaa2021a50e34e691df))
* update import paths and installation command to reflect new package name ([0b5d0cf](https://github.com/inertia-vuetify/notifications/commit/0b5d0cfa77c5247a03e8680cf7fd8046614a5d33))
* update package name and repository URL in package.json, add .idea to .gitignore ([a49462b](https://github.com/inertia-vuetify/notifications/commit/a49462bf4ea2b07f3ccbae25a2196bc52078636f))
* update package name to include scope and resolve merge conflicts in package-lock.json ([0ec38f9](https://github.com/inertia-vuetify/notifications/commit/0ec38f954fe8a80d2e420468aa356e321d0452fc))

## [1.0.3](https://github.com/gigerIT/inertia-vuetify-notifications/compare/v1.0.2...v1.0.3) (2025-12-19)


### Bug Fixes

* trigger ci publish ([2ec2473](https://github.com/gigerIT/inertia-vuetify-notifications/commit/2ec24738eaffaebd494069f4c05403e4e996bc13))

## [1.0.2](https://github.com/gigerIT/inertia-vuetify-notifications/compare/v1.0.1...v1.0.2) (2025-12-19)


### Bug Fixes

* trigger ci publish ([1d8502f](https://github.com/gigerIT/inertia-vuetify-notifications/commit/1d8502f5fff027f4b762a32fcd9e38156953e251))

## [1.0.1](https://github.com/gigerIT/inertia-vuetify-notifications/compare/v1.0.0...v1.0.1) (2025-12-19)


### Bug Fixes

* update GitHub Actions workflow to include id-token permission ([311f62f](https://github.com/gigerIT/inertia-vuetify-notifications/commit/311f62ff85ea21127bb2059300f9f65f7257236f))

## 1.0.0 (2025-12-19)


### Features

* v1 ([9830009](https://github.com/gigerIT/inertia-vuetify-notifications/commit/9830009cb71cc300b7671c0970770dd3a0601380))
