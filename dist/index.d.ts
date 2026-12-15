import { Anchor } from 'vuetify/lib/util/anchor.types.mjs';
import { ArrivalToasts } from '@inertiaui/notifications-vue';
import { BuiltInToastType } from '@inertiaui/notifications-vue';
import { Component } from 'vue';
import { ComponentOptionsMixin } from 'vue';
import { ComponentProvideOptions } from 'vue';
import { DEFAULT_ERROR_MESSAGES } from '@inertiaui/notifications-vue';
import { DEFAULT_INBOX_LABELS } from '@inertiaui/notifications-vue';
import { DEFAULT_PREFERENCES_LABELS } from '@inertiaui/notifications-vue';
import { DefineComponent } from 'vue';
import { DurationOptions } from '@inertiaui/notifications-vue';
import { EchoChannelLike } from '@inertiaui/notifications-vue';
import { EchoLike } from '@inertiaui/notifications-vue';
import { ErrorToastContent } from '@inertiaui/notifications-vue';
import { ErrorToastMessages } from '@inertiaui/notifications-vue';
import { FlashedToast } from '@inertiaui/notifications-vue';
import { groupItems } from '@inertiaui/notifications-vue';
import { IconContext } from '@inertiaui/notifications-vue';
import { IconResolverFn } from '@inertiaui/notifications-vue';
import { InboxAction } from '@inertiaui/notifications-vue';
import { InboxActor } from '@inertiaui/notifications-vue';
import { InboxBatchAction } from '@inertiaui/notifications-vue';
import { InboxChange } from '@inertiaui/notifications-vue';
import { InboxCounts } from '@inertiaui/notifications-vue';
import { InboxFilter } from '@inertiaui/notifications-vue';
import { InboxGroup } from '@inertiaui/notifications-vue';
import { InboxItem } from '@inertiaui/notifications-vue';
import { InboxLabels } from '@inertiaui/notifications-vue';
import { InboxState } from '@inertiaui/notifications-vue';
import { InboxStore } from '@inertiaui/notifications-vue';
import { inboxStore } from '@inertiaui/notifications-vue';
import { InboxTab } from '@inertiaui/notifications-vue';
import { InertiaUIFlashData } from '@inertiaui/notifications-vue';
import { initNotifications } from '@inertiaui/notifications-vue';
import { isSnoozed } from '@inertiaui/notifications-vue';
import { NotificationsOptions } from '@inertiaui/notifications-vue';
import { pauseEnd } from '@inertiaui/notifications-vue';
import { PausePreset } from '@inertiaui/notifications-vue';
import { pauseTime } from '@inertiaui/notifications-vue';
import { PreferenceCategory } from '@inertiaui/notifications-vue';
import { PreferenceChannel } from '@inertiaui/notifications-vue';
import { PreferenceFrequency } from '@inertiaui/notifications-vue';
import { PreferenceGroup } from '@inertiaui/notifications-vue';
import { PreferenceNotificationHours } from '@inertiaui/notifications-vue';
import { PreferenceSection } from '@inertiaui/notifications-vue';
import { PreferencesLabels } from '@inertiaui/notifications-vue';
import { PreferencesState } from '@inertiaui/notifications-vue';
import { PreferencesStore } from '@inertiaui/notifications-vue';
import { preferencesStore } from '@inertiaui/notifications-vue';
import { PreferenceWeekday } from '@inertiaui/notifications-vue';
import { PromiseToast } from '@inertiaui/notifications-vue';
import { PromiseToastOptions } from '@inertiaui/notifications-vue';
import { PublicProps } from 'vue';
import { PushDeviceState } from '@inertiaui/notifications-vue';
import { PushReason } from '@inertiaui/notifications-vue';
import { PushState } from '@inertiaui/notifications-vue';
import { relativeTime } from '@inertiaui/notifications-vue';
import { requestNotificationPermission } from '@inertiaui/notifications-vue';
import { resolveIcon } from '@inertiaui/notifications-vue';
import { setIconResolver } from '@inertiaui/notifications-vue';
import { setTranslations } from '@inertiaui/notifications-vue';
import { SnoozeOption } from '@inertiaui/notifications-vue';
import { snoozeOptions } from '@inertiaui/notifications-vue';
import { StoreOptions } from '@inertiaui/notifications-vue';
import { Toast } from '@inertiaui/notifications-vue';
import { toast } from '@inertiaui/notifications-vue';
import { ToastAction } from '@inertiaui/notifications-vue';
import { ToastActionMethod } from '@inertiaui/notifications-vue';
import { ToastActionVisitOptions } from '@inertiaui/notifications-vue';
import { ToastCloseReason } from '@inertiaui/notifications-vue';
import { ToastContent } from '@inertiaui/notifications-vue';
import { ToastFunction } from '@inertiaui/notifications-vue';
import { ToastIcon } from '@inertiaui/notifications-vue';
import { ToastInput } from '@inertiaui/notifications-vue';
import { ToastOptions } from '@inertiaui/notifications-vue';
import { ToastPosition } from '@inertiaui/notifications-vue';
import { ToastState } from '@inertiaui/notifications-vue';
import { ToastStore } from '@inertiaui/notifications-vue';
import { ToastTimer } from '@inertiaui/notifications-vue';
import { ToastType } from '@inertiaui/notifications-vue';
import { ToastTypeLabels } from '@inertiaui/notifications-vue';
import { ToastUpdate } from '@inertiaui/notifications-vue';
import { TrackToastOptions } from '@inertiaui/notifications-vue';
import { trans } from '@inertiaui/notifications-vue';
import { TranslationKey } from '@inertiaui/notifications-vue';
import { TranslationParams } from '@inertiaui/notifications-vue';
import { TranslationValue } from '@inertiaui/notifications-vue';
import { UseNotifications } from '@inertiaui/notifications-vue';
import { useNotifications } from '@inertiaui/notifications-vue';
import { UsePreferences } from '@inertiaui/notifications-vue';
import { usePreferences } from '@inertiaui/notifications-vue';
import { UsePush } from '@inertiaui/notifications-vue';
import { usePush } from '@inertiaui/notifications-vue';
import { UseToasts } from '@inertiaui/notifications-vue';
import { useToasts } from '@inertiaui/notifications-vue';
import { VIcon } from 'vuetify/components';
import { VMenu } from 'vuetify/components';

declare const __VLS_base: DefineComponent<__VLS_Props, {}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {
    action: (item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent) => any;
    itemClick: (item: InboxItem, event: MouseEvent) => any;
}, string, PublicProps, Readonly<__VLS_Props> & Readonly<{
    onAction?: ((item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent) => any) | undefined;
    onItemClick?: ((item: InboxItem, event: MouseEvent) => any) | undefined;
}>, {
    snooze: (now: Date) => SnoozeOption[];
    filter: InboxFilter;
    icons: Readonly<Partial<Record<string, IconValue>>>;
    iconResolver: IconResolverFn | null;
    group: boolean;
    category: string | null;
    locale: string;
    maxCount: number;
    labels: Partial<InboxLabels>;
    buffer: number;
    manual: boolean;
    preserveUrl: boolean;
}, {}, {}, {}, string, ComponentProvideOptions, false, {}, any>;

declare const __VLS_base_2: DefineComponent<__VLS_Props_2, {}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {}, string, PublicProps, Readonly<__VLS_Props_2> & Readonly<{}>, {
    color: string;
    locale: string;
    labels: Partial<PreferencesLabels>;
}, {}, {}, {}, string, ComponentProvideOptions, false, {}, any>;

declare const __VLS_export: __VLS_WithSlots< DefineComponent<{
    position?: ToastPosition;
    /** Shows only the toasts whose `toaster` option has this name */
    name?: string;
    /** The accessible name of the toast region, in place of the `toaster_label` translation */
    label?: string;
    /** The accessible name of each dismiss button; `:title` is replaced with the toast's title */
    dismissLabel?: TranslationValue;
    /** `KeyboardEvent.code` values and modifier names that focus the newest toast. Pass `[]` to disable. */
    hotkey?: readonly string[];
    /** The words screen readers hear before a toast's title, in place of the `toast_type_` translations */
    typeLabels?: ToastTypeLabels;
    /** How many toasts show in the collapsed stack */
    visibleToasts?: number;
    /** Show every toast at full height instead of stacking them */
    expand?: boolean;
    /** Show a bar that counts down the time left on timed toasts */
    progress?: boolean;
    /** Vuetify icons by name, for the `icon` option of toasts, for toast types, and for `dismiss` */
    icons?: NotificationIcons;
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null;
    /** Components that render the toasts of a type in place of the default content, keyed by the type */
    components?: Record<string, Component>;
    /** Vuetify colors by toast type. Types without one use the snackbar's own color. */
    colors?: Record<string, string>;
    /** Pixels between stacked toasts */
    gap?: number;
}, {}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {}, string, PublicProps, Readonly<{
    position?: ToastPosition;
    /** Shows only the toasts whose `toaster` option has this name */
    name?: string;
    /** The accessible name of the toast region, in place of the `toaster_label` translation */
    label?: string;
    /** The accessible name of each dismiss button; `:title` is replaced with the toast's title */
    dismissLabel?: TranslationValue;
    /** `KeyboardEvent.code` values and modifier names that focus the newest toast. Pass `[]` to disable. */
    hotkey?: readonly string[];
    /** The words screen readers hear before a toast's title, in place of the `toast_type_` translations */
    typeLabels?: ToastTypeLabels;
    /** How many toasts show in the collapsed stack */
    visibleToasts?: number;
    /** Show every toast at full height instead of stacking them */
    expand?: boolean;
    /** Show a bar that counts down the time left on timed toasts */
    progress?: boolean;
    /** Vuetify icons by name, for the `icon` option of toasts, for toast types, and for `dismiss` */
    icons?: NotificationIcons;
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null;
    /** Components that render the toasts of a type in place of the default content, keyed by the type */
    components?: Record<string, Component>;
    /** Vuetify colors by toast type. Types without one use the snackbar's own color. */
    colors?: Record<string, string>;
    /** Pixels between stacked toasts */
    gap?: number;
}> & Readonly<{}>, {
    position: "bottom-right" | "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center";
    progress: boolean;
    gap: number;
    icons: Readonly<Partial<Record<string, IconValue>>>;
    iconResolver: IconResolverFn | null;
    typeLabels: Partial<Record< ToastType, string>>;
    dismissLabel: TranslationValue;
    label: string;
    name: string;
    components: Record<string, Component>;
    hotkey: readonly string[];
    visibleToasts: number;
    expand: boolean;
    colors: Record<string, string>;
}, {}, {}, {}, string, ComponentProvideOptions, false, {}, any>, {
    /** Replaces the content of each toast */
    toast?(props: {
        toast: Toast;
        dismiss: () => void;
        runAction: (index: number, event: MouseEvent) => void;
    }): unknown;
    /** Replaces the icon of each toast */
    icon?(props: {
        toast: Toast;
    }): unknown;
}>;

declare const __VLS_export_2: __VLS_WithSlots_2< DefineComponent<{
    /** Text of the notification center, in place of the `inbox_` translations; `:count` and `:title` are replaced */
    labels?: Partial<InboxLabels>;
    /** What the bell shows when there are notifications: the number, a dot, or nothing */
    badge?: "count" | "dot" | "none";
    /** Which notifications the badge counts: those that arrived since the panel was last opened, or every unread one */
    count?: "unseen" | "unread";
    /** The highest number the badge shows; larger counts show as this number with a plus, such as 99+ */
    maxCount?: number;
    /** The URL of a page with every notification; the panel then links to it */
    href?: string;
    /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `bell` */
    icons?: NotificationIcons;
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null;
    /** The locale of relative times and numbers; defaults to the browser's */
    locale?: string;
    /** Show notifications with the same `InboxMessage::group()` key as one, with a button that shows the others */
    group?: boolean;
    /** The snooze times to offer, from the current time, in place of the built-in ones */
    snooze?: (now: Date) => SnoozeOption[];
    /** Where the panel opens next to the bell, as a Vuetify location. It moves to the other side when there is no room. */
    location?: InstanceType<typeof VMenu>["$props"]["location"];
    /** The width of the panel in pixels. It never grows wider than the screen. */
    width?: number | string;
    /** The Vuetify color of the badge */
    badgeColor?: string;
} & {
    /** Whether the panel is open. Bind it with `v-model:open` to open and close the panel from elsewhere. */
    open?: boolean;
}, {}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {
    action: (item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent) => any;
    "update:open": (value: boolean) => any;
    itemClick: (item: InboxItem, event: MouseEvent) => any;
}, string, PublicProps, Readonly<{
    /** Text of the notification center, in place of the `inbox_` translations; `:count` and `:title` are replaced */
    labels?: Partial<InboxLabels>;
    /** What the bell shows when there are notifications: the number, a dot, or nothing */
    badge?: "count" | "dot" | "none";
    /** Which notifications the badge counts: those that arrived since the panel was last opened, or every unread one */
    count?: "unseen" | "unread";
    /** The highest number the badge shows; larger counts show as this number with a plus, such as 99+ */
    maxCount?: number;
    /** The URL of a page with every notification; the panel then links to it */
    href?: string;
    /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `bell` */
    icons?: NotificationIcons;
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null;
    /** The locale of relative times and numbers; defaults to the browser's */
    locale?: string;
    /** Show notifications with the same `InboxMessage::group()` key as one, with a button that shows the others */
    group?: boolean;
    /** The snooze times to offer, from the current time, in place of the built-in ones */
    snooze?: (now: Date) => SnoozeOption[];
    /** Where the panel opens next to the bell, as a Vuetify location. It moves to the other side when there is no room. */
    location?: InstanceType<typeof VMenu>["$props"]["location"];
    /** The width of the panel in pixels. It never grows wider than the screen. */
    width?: number | string;
    /** The Vuetify color of the badge */
    badgeColor?: string;
} & {
    /** Whether the panel is open. Bind it with `v-model:open` to open and close the panel from elsewhere. */
    open?: boolean;
}> & Readonly<{
    onAction?: ((item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
    onItemClick?: ((item: InboxItem, event: MouseEvent) => any) | undefined;
}>, {
    snooze: (now: Date) => SnoozeOption[];
    count: "unread" | "unseen";
    location: Anchor;
    icons: Readonly<Partial<Record<string, IconValue>>>;
    iconResolver: IconResolverFn | null;
    width: string | number;
    group: boolean;
    badge: "count" | "none" | "dot";
    href: string;
    open: boolean;
    locale: string;
    maxCount: number;
    labels: Partial<InboxLabels>;
    badgeColor: string;
}, {}, {}, {}, string, ComponentProvideOptions, false, {}, any>, {
    /** Replaces the content of each notification. It receives the props of the built-in `NotificationItem`. */
    item?(props: NotificationItemProps): unknown;
    /** Replaces the text shown when the selected tab has no notifications */
    empty?(props: {
        filter: InboxFilter;
    }): unknown;
    /** Replaces the content of the bell button: the bell icon and the badge */
    trigger?(props: NotificationCenterTriggerProps): unknown;
    /** Replaces the badge on the bell. It renders only while the count is above zero. */
    badge?(props: NotificationCenterBadgeProps): unknown;
    /** Replaces the top of the panel, with the title, the bulk actions, and the pause button */
    header?(props: NotificationCenterHeaderProps): unknown;
    /** Replaces the content of each tab */
    tab?(props: NotificationCenterTabProps): unknown;
    /** Replaces the spinner while the list loads */
    loading?(props: Record<string, never>): unknown;
    /** Replaces the message and the button shown when loading the list, or its next page, failed */
    error?(props: NotificationCenterErrorProps): unknown;
    /** Replaces the bottom of the panel, which links to `href` by default */
    footer?(props: NotificationCenterFooterProps): unknown;
}>;

declare const __VLS_export_3: __VLS_WithSlots_3<typeof __VLS_base, __VLS_Slots>;

declare const __VLS_export_4: DefineComponent<NotificationItemProps, {}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {}, string, PublicProps, Readonly<NotificationItemProps> & Readonly<{}>, {
    snooze: (now: Date) => SnoozeOption[];
    pendingAction: number;
    icons: Readonly<Partial<Record<string, IconValue>>>;
    iconResolver: IconResolverFn | null;
    selected: boolean;
    allowedActions: readonly InboxAction[];
    locale: string;
    labels: Partial<InboxLabels>;
    onSelectedChange: (selected: boolean) => void;
}, {}, {}, {}, string, ComponentProvideOptions, false, {}, any>;

declare const __VLS_export_5: __VLS_WithSlots_4<typeof __VLS_base_2, __VLS_Slots_2>;

declare type __VLS_Props = {
    /** The name of the page prop that holds `Inbox::page()` or `Inbox::scroll()` */
    data: string;
    /** The filter the page prop was loaded with, in place of the URL's `filter` query parameter */
    filter?: InboxFilter;
    /** Text of the list, in place of the `inbox_` translations; `:count` and `:title` are replaced */
    labels?: Partial<InboxLabels>;
    /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `empty` */
    icons?: NotificationIcons;
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null;
    /** The locale of relative times and numbers; defaults to the browser's */
    locale?: string;
    /** How far from the end of the list, in pixels, the next page starts loading */
    buffer?: number;
    /** Load the next page with a button instead of when the end of the list scrolls into view */
    manual?: boolean;
    /** Keep the URL when a page loads, instead of adding its cursor */
    preserveUrl?: boolean;
    /** The category the page prop was loaded with, in place of the URL's `category` query parameter */
    category?: string | null;
    /** Show notifications with the same `InboxMessage::group()` key as one, with a button that shows the others */
    group?: boolean;
    /** The snooze times to offer, from the current time, in place of the built-in ones */
    snooze?: (now: Date) => SnoozeOption[];
    /** The highest number the tabs and categories show; larger counts show as this number with a plus, such as 99+ */
    maxCount?: number;
};

declare type __VLS_Props_2 = {
    /** Text of the component, in place of the `preferences_` translations */
    labels?: Partial<PreferencesLabels>;
    /** The locale of the weekday names and of when other devices were active; defaults to the browser's */
    locale?: string;
    /** The Vuetify color of the switches and the main button */
    color?: string;
};

declare type __VLS_Slots = {
    /** Replaces the content of each notification. It receives the props of the built-in `NotificationItem`. */
    item?(props: NotificationItemProps): unknown;
    /** Replaces the text shown when there are no notifications */
    empty?(props: {
        filter: InboxFilter;
    }): unknown;
    /** Replaces the top of the list, with the bulk actions and the pause button */
    header?(props: NotificationListHeaderProps): unknown;
    /** Replaces the content of each tab */
    tab?(props: NotificationCenterTabProps): unknown;
};

declare type __VLS_Slots_2 = {
    /** Replaces the label, badge, and description of each category */
    category?(props: {
        category: PreferenceCategory;
    }): unknown;
    /** Replaces the label and description of each group */
    group?(props: {
        group: PreferenceGroup;
    }): unknown;
    /** Replaces the label of each channel's column */
    channel?(props: {
        channel: PreferenceChannel;
    }): unknown;
    /** Replaces the text shown when there are no categories */
    empty?(): unknown;
};

declare type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

declare type __VLS_WithSlots_2<T, S> = T & {
    new (): {
        $slots: S;
    };
};

declare type __VLS_WithSlots_3<T, S> = T & {
    new (): {
        $slots: S;
    };
};

declare type __VLS_WithSlots_4<T, S> = T & {
    new (): {
        $slots: S;
    };
};

export { ArrivalToasts }

export { BuiltInToastType }

export { DEFAULT_ERROR_MESSAGES }

export { DEFAULT_INBOX_LABELS }

export { DEFAULT_PREFERENCES_LABELS }

/**
 * The built-in icons. Toast types and the dismiss button use Vuetify's aliases, so they follow the
 * application's icon set. The rest are Material Design Icons as SVG paths, which render with every icon set.
 */
export declare const defaultIcons: Readonly<Record<string, IconValue>>;

export { DurationOptions }

export { EchoChannelLike }

export { EchoLike }

export { ErrorToastContent }

export { ErrorToastMessages }

export { FlashedToast }

export { groupItems }

export { IconContext }

export { IconResolverFn }

/** What Vuetify's `VIcon` renders: an icon name or alias, SVG paths, or a component */
export declare type IconValue = NonNullable<InstanceType<typeof VIcon>['$props']['icon']>;

export { InboxAction }

export { InboxActor }

export { InboxBatchAction }

export { InboxChange }

export { InboxCounts }

export { InboxFilter }

export { InboxGroup }

export { InboxItem }

export { InboxLabels }

export { InboxState }

export { InboxStore }

export { inboxStore }

export { InboxTab }

export { InertiaUIFlashData }

export { initNotifications }

export { isSnoozed }

export declare const NotificationCenter: typeof __VLS_export_2;

/** What the `badge` slot receives. It renders only while the count is above zero. */
export declare interface NotificationCenterBadgeProps {
    count: number;
    /** The count as the built-in badge shows it, such as "99+" */
    text: string;
}

/** What the `error` slot receives: loading the list failed, or with `more`, its next page */
export declare interface NotificationCenterErrorProps {
    more: boolean;
    retry: () => void;
}

/** What the `footer` slot receives: the bottom of the panel */
export declare interface NotificationCenterFooterProps {
    href: string | undefined;
    close: () => void;
}

/** What the `header` slot of the `NotificationCenter` receives: the top of the panel */
export declare interface NotificationCenterHeaderProps extends NotificationListHeaderProps {
    /** The ID that names the panel. Give it to your heading, so the panel keeps its accessible name. */
    titleId: string;
    title: string;
    close: () => void;
}

/** What the `tab` slot receives: the content of each tab */
export declare interface NotificationCenterTabProps {
    filter: InboxFilter;
    label: string;
    selected: boolean;
    /** The unread count on the Unread tab, or `null` on the other tabs */
    count: number | null;
}

/** What the `trigger` slot receives: the content of the bell button */
export declare interface NotificationCenterTriggerProps {
    open: boolean;
    /** The count the badge shows, as chosen with the `count` prop */
    count: number;
    counts: InboxCounts;
}

/**
 * Icons by name, as Vuetify icon values: a name of the application's icon set such as `mdi-rocket`,
 * an alias such as `$success`, SVG paths, or a component.
 */
export declare type NotificationIcons = Readonly<Partial<Record<string, IconValue>>>;

export declare const NotificationItem: typeof __VLS_export_4;

export declare interface NotificationItemProps {
    item: InboxItem;
    /** The current time in milliseconds, for the relative time and whether the snooze has ended. Keep it current. */
    now: number;
    /** Text of the item, in place of the `inbox_` translations */
    labels?: Partial<InboxLabels>;
    /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `archive` */
    icons?: NotificationIcons;
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null;
    /** The locale of times; defaults to the browser's */
    locale?: string;
    /** The index of the action that is running, from `pendingActions` of the inbox state */
    pendingAction?: number;
    /** The snooze times to offer, from the current time, in place of the built-in ones */
    snooze?: (now: Date) => SnoozeOption[];
    /** The actions the item shows buttons for, from `allowedActions` of the inbox state */
    allowedActions?: readonly InboxAction[];
    /** Whether the notification is selected, for the actions of the selection bar */
    selected?: boolean;
    /** Called when the user selects or deselects the notification. Without it, the item has no checkbox. */
    onSelectedChange?: (selected: boolean) => void;
}

export declare const NotificationList: typeof __VLS_export_3;

/** What the `header` slot of the `NotificationList` receives: the bulk actions and the pause button above the list */
export declare interface NotificationListHeaderProps {
    filter: InboxFilter;
    category: string | null;
    /** The unread notifications of the selected category, or of every category, which `markAllAsRead()` changes */
    unread: number;
    markAllAsRead: () => void;
    /** Whether the built-in header offers to archive all: the All list shows, and the application offers archiving */
    canArchiveAll: boolean;
    archiveAll: () => void;
    /** What the user may do with notifications besides reading them, from the server's `inbox.actions` config */
    allowedActions: readonly InboxAction[];
    /** Whether the application offers pausing */
    canPause: boolean;
    /** The end of the pause, or `null` while notifications are not paused */
    pausedUntil: string | null;
    pauseOptions: readonly PauseOption[];
    /** Pauses notifications for one of `pauseOptions`, counted from the call */
    pause: (option: PauseOption) => void;
    resume: () => void;
}

export declare const NotificationPreferences: typeof __VLS_export_5;

export { NotificationsOptions }

export { pauseEnd }

export declare interface PauseOption {
    preset: PausePreset;
    label: string;
    /** The end of the pause by the list's clock, such as "3:30 PM" */
    time: string;
}

export { PausePreset }

export { pauseTime }

export { PreferenceCategory }

export { PreferenceChannel }

export { PreferenceFrequency }

export { PreferenceGroup }

export { PreferenceNotificationHours }

export { PreferenceSection }

export { PreferencesLabels }

export { PreferencesState }

export { PreferencesStore }

export { preferencesStore }

export { PreferenceWeekday }

export { PromiseToast }

export { PromiseToastOptions }

export { PushDeviceState }

export { PushReason }

export { PushState }

export { relativeTime }

export { requestNotificationPermission }

export { resolveIcon }

export { setIconResolver }

export { setTranslations }

export { SnoozeOption }

export { snoozeOptions }

export { StoreOptions }

export { Toast }

export { toast }

export { ToastAction }

export { ToastActionMethod }

export { ToastActionVisitOptions }

export { ToastCloseReason }

/** The props of a component in the Toaster's `components` prop, which renders the toasts of one type */
export declare interface ToastComponentProps {
    toast: Toast;
    /** Closes the toast, as its dismiss button does */
    dismiss: () => void;
    /** Runs an action of the toast. Pass the click event, so a modified click on a link opens it in a new tab. */
    runAction: (index: number, event: MouseEvent) => void;
}

export { ToastContent }

export declare const Toaster: typeof __VLS_export;

export { ToastFunction }

export { ToastIcon }

export { ToastInput }

export { ToastOptions }

export { ToastPosition }

export { ToastState }

export { ToastStore }

export { ToastTimer }

export { ToastType }

export { ToastTypeLabels }

export { ToastUpdate }

export { TrackToastOptions }

export { trans }

export { TranslationKey }

export { TranslationParams }

export { TranslationValue }

export { UseNotifications }

export { useNotifications }

export { UsePreferences }

export { usePreferences }

export { UsePush }

export { usePush }

export { UseToasts }

export { useToasts }

export { }
