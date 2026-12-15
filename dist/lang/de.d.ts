import { TranslationKey } from '@inertiaui/notifications-vue';

declare const de: ToastTranslations;
export { de }
export default de;

/** The keys the toasts and the Toaster render, with their upstream names */
declare type ToastTranslationKey = Extract<TranslationKey, `toast${string}` | `error_toast_${string}` | 'inbox_toast_view' | 'inbox_toast_view_alt'>;

declare type ToastTranslations = Record<ToastTranslationKey, string>;

export { }
