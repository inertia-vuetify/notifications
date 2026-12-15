import { TranslationKey } from '@inertiaui/notifications-vue';

export declare const cs: ToastTranslations;

export declare const de: ToastTranslations;

export declare const en: ToastTranslations;

export declare const fr: ToastTranslations;

export declare const it: ToastTranslations;

/** All locales keyed by code, for `setTranslations(lang[locale])` */
declare const lang: {
    cs: ToastTranslations;
    de: ToastTranslations;
    en: ToastTranslations;
    fr: ToastTranslations;
    it: ToastTranslations;
    lt: ToastTranslations;
};
export default lang;

export declare const lt: ToastTranslations;

/** The keys the toasts and the Toaster render, with their upstream names */
export declare type ToastTranslationKey = Extract<TranslationKey, `toast${string}` | `error_toast_${string}` | 'inbox_toast_view' | 'inbox_toast_view_alt'>;

export declare type ToastTranslations = Record<ToastTranslationKey, string>;

export { }
