// First, because it declares the order of Vuetify's CSS layers, which a component's styles would otherwise decide
import 'vuetify/styles';
import '../css/app.css';

import { initNotifications } from '@inertia-vuetify/notifications';
import { createInertiaApp } from '@inertiajs/vue3';
import AppLayout from './layouts/AppLayout.vue';
import { createAppVuetify } from './plugins/vuetify';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Before createInertiaApp, so toasts in the first response are caught. Does nothing during SSR.
initNotifications({
    // Failed requests show a toast instead of Inertia's error dialog
    errorToasts: true,
    inbox: {
        // The demo has no websocket server, so the counts are refreshed every 15 seconds
        poll: 15_000,
        titleCount: true,
    },
});

// The @inertiajs/vite plugin resolves ./pages and reuses this entry for SSR
createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    // A persistent layout, so the Toaster and the notification center stay mounted between pages
    layout: () => AppLayout,
    withApp(app, { ssr }) {
        app.use(createAppVuetify(ssr));
    },
    progress: {
        color: '#4B5563',
    },
});
