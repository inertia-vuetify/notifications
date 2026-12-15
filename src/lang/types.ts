import type { TranslationKey } from '@inertiaui/notifications-vue'

/** The keys the toasts and the Toaster render, with their upstream names */
export type ToastTranslationKey = Extract<TranslationKey, `toast${string}` | `error_toast_${string}` | 'inbox_toast_view' | 'inbox_toast_view_alt'>

export type ToastTranslations = Record<ToastTranslationKey, string>
