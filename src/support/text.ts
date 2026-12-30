import { trans, type Toast, type ToastAction, type ToastType, type ToastTypeLabels, type TranslationValue } from '@inertiaui/notifications-vue'

export const own = <T>(map: Readonly<Partial<Record<string, T>>>, key: string): T | undefined =>
  Object.hasOwn(map, key) ? map[key] : undefined

/** Text of a `labels`-style override, which is a string with `:placeholders` or a function */
export function format(value: TranslationValue, params: Record<string, string | number> = {}): string {
  if (typeof value === 'function') return value(params)

  return value.replace(/:([a-zA-Z_]+)/g, (match, key: string) => (key in params ? String(params[key]) : match))
}

export type Translate<Name extends string> = (name: Name, params?: Record<string, string | number>) => string

/** The texts of a component: from its `labels` prop, or else the translation whose key is the name in snake case after the prefix */
export const translator = <Name extends string>(prefix: 'inbox' | 'preferences', labels: () => Readonly<Partial<Record<Name, TranslationValue>>>): Translate<Name> =>
  (name, params = {}) => {
    const given = own(labels(), name)

    return given === undefined ? trans(`${prefix}_${name.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)}`, params) : format(given, params)
  }

/** The word screen readers hear before a toast's title, such as "Error". Empty for types without one. */
export function typeLabel(type: ToastType, labels: ToastTypeLabels = {}): string {
  const custom = own(labels, type)
  if (custom !== undefined) return custom

  // trans() returns the key itself for a type without a translation, such as a custom type
  const key = `toast_type_${type}`
  const text = trans(key)
  return text === key ? '' : text
}

/** The text screen readers announce for a toast, such as "Error: Payment failed. Your card was declined." */
export function announcement(toast: Pick<Toast, 'type' | 'title' | 'description' | 'actions'>, labels: ToastTypeLabels = {}): string {
  const label = typeLabel(toast.type, labels)
  const title = label ? `${label}: ${toast.title}` : toast.title
  const sentences = [/[.!?…]$/.test(title) ? title : `${title}.`]

  if (toast.description) sentences.push(toast.description)
  for (const action of toast.actions) {
    if (action.altText) sentences.push(action.altText)
  }

  return sentences.join(' ')
}

/** A URL that is safe to link to: relative, or with a scheme that runs no script */
export function safeHref(href: unknown): string | undefined {
  if (typeof href !== 'string') return undefined

  // Browsers ignore whitespace and control characters in the scheme
  // eslint-disable-next-line no-control-regex
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(href.replace(/[\u0000- ]/g, ''))?.[1]?.toLowerCase()

  return scheme === undefined || ['http', 'https', 'mailto', 'tel'].includes(scheme) ? href : undefined
}

/** The URL an action links to when it navigates with GET; such actions render as links */
export function actionHref<Target>(action: ToastAction<Target>): string | undefined {
  return action.href && (action.method ?? 'get') === 'get' ? safeHref(action.href) : undefined
}

const modifierKeys = {
  altKey: 'toaster_hotkey_alt',
  ctrlKey: 'toaster_hotkey_ctrl',
  metaKey: 'toaster_hotkey_meta',
  shiftKey: 'toaster_hotkey_shift',
} as const

type Modifier = keyof typeof modifierKeys

const isModifier = (key: string): key is Modifier => Object.hasOwn(modifierKeys, key)

/** Whether a key press is the shortcut, given as `KeyboardEvent.code` values and modifier names */
export function matchesHotkey(event: KeyboardEvent, hotkey: readonly string[]): boolean {
  if (hotkey.length === 0) return false

  const codes = hotkey.filter(key => !isModifier(key))
  return (Object.keys(modifierKeys) as Modifier[]).every(modifier => event[modifier] === hotkey.includes(modifier))
    && codes.length > 0
    && codes.every(code => event.code === code)
}

/** The shortcut as text, such as "Alt+T" */
export function hotkeyLabel(hotkey: readonly string[]): string {
  return hotkey
    .map(key => (isModifier(key) ? trans(modifierKeys[key]) : key.replace(/^(Key|Digit)/, '')))
    .join(trans('toaster_hotkey_separator'))
}

/** Inline styles of a message in place of a list */
export const centered = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '40px 16px', textAlign: 'center' } as const

/** Inline styles of the area that a `StateMessage` fills */
export const message = { padding: '16px 0' } as const

/** Inline styles that hide text from sight but not from screen readers */
export const srOnly = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  border: 0,
} as const
