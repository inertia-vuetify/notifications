import {
  mdiArchiveArrowDownOutline,
  mdiArchiveArrowUpOutline,
  mdiBellOffOutline,
  mdiBellOutline,
  mdiBellRingOutline,
  mdiBellSleepOutline,
  mdiBullhornOutline,
  mdiCheckCircleOutline,
  mdiClockOutline,
  mdiClockRemoveOutline,
  mdiDotsVertical,
  mdiEmailOpenOutline,
  mdiEmailOutline,
  mdiInboxOutline,
  mdiPauseCircleOutline,
  mdiTrashCanOutline,
  mdiVolumeHigh,
  mdiVolumeOff,
} from '@mdi/js'
import { resolveIcon, type IconContext, type IconResolverFn } from '@inertiaui/notifications-vue'
import type { VIcon } from 'vuetify/components'

/** What Vuetify's `VIcon` renders: an icon name or alias, SVG paths, or a component */
export type IconValue = NonNullable<InstanceType<typeof VIcon>['$props']['icon']>

/**
 * Icons by name, as Vuetify icon values: a name of the application's icon set such as `mdi-rocket`,
 * an alias such as `$success`, SVG paths, or a component.
 */
export type NotificationIcons = Readonly<Partial<Record<string, IconValue>>>

/**
 * The built-in icons. Toast types and the dismiss button use Vuetify's aliases, so they follow the
 * application's icon set. The rest are Material Design Icons as SVG paths, which render with every icon set.
 */
export const defaultIcons: Readonly<Record<string, IconValue>> = {
  success: '$success',
  info: '$info',
  warning: '$warning',
  error: '$error',
  dismiss: '$close',
  bell: [mdiBellOutline],
  paused: [mdiBellSleepOutline],
  notification: [mdiBellRingOutline],
  announcement: [mdiBullhornOutline],
  read: [mdiEmailOpenOutline],
  unread: [mdiEmailOutline],
  archive: [mdiArchiveArrowDownOutline],
  unarchive: [mdiArchiveArrowUpOutline],
  snooze: [mdiClockOutline],
  unsnooze: [mdiClockRemoveOutline],
  mute: [mdiVolumeOff],
  unmute: [mdiVolumeHigh],
  delete: [mdiTrashCanOutline],
  more: [mdiDotsVertical],
  pause: [mdiPauseCircleOutline],
  result: [mdiCheckCircleOutline],
  empty: [mdiInboxOutline],
  'bell-off': [mdiBellOffOutline],
}

const own = <T>(map: Readonly<Partial<Record<string, T>>>, key: string): T | undefined =>
  Object.hasOwn(map, key) ? map[key] : undefined

/**
 * The icon a component shows for a name: from its `icons` prop, then from its `iconResolver` prop
 * (or the global resolver of `setIconResolver()` without one), then the built-in icon.
 */
export function iconFor(
  name: string,
  context: IconContext,
  icons: NotificationIcons = {},
  resolver?: IconResolverFn | null,
): IconValue | undefined {
  const custom = own(icons, name) ?? (resolver ? resolver(name, context) : resolveIcon(name, context))

  return (custom as IconValue | null | undefined) ?? own(defaultIcons, name)
}
