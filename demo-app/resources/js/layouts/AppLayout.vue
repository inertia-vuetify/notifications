<script setup lang="ts">
import { NotificationCenter, Toaster } from '@inertia-vuetify/notifications';
import { router, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { useTheme } from 'vuetify';

const page = usePage();
const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const links = [
    { title: 'Toasts', href: '/' },
    { title: 'Notifications', href: '/notifications' },
    { title: 'Preferences', href: '/preferences' },
];

const isCurrent = (href: string) => page.url.split('?')[0] === href;

// VBtn renders a plain link, so Inertia visits it here, unless the browser opens it itself, such as in a new tab
function visit(event: MouseEvent, href: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    router.visit(href);
}
</script>

<template>
    <v-app>
        <v-app-bar flat border="b">
            <v-app-bar-title>Inertia Vuetify Notifications</v-app-bar-title>
            <v-btn
                v-for="link in links"
                :key="link.href"
                :href="link.href"
                :active="isCurrent(link.href)"
                variant="text"
                @click="visit($event, link.href)"
            >
                {{ link.title }}
            </v-btn>
            <!-- The bell with its panel. The page behind `href` lists every notification. -->
            <NotificationCenter href="/notifications" />
            <v-btn
                :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
                :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
                @click="theme.toggle()"
            />
        </v-app-bar>

        <v-main>
            <v-container max-width="960" class="py-8">
                <slot />
            </v-container>
        </v-main>

        <!-- A custom toast type gets its icon and color here -->
        <Toaster progress :icons="{ deployment: 'mdi-rocket-launch' }" :colors="{ deployment: 'deep-purple' }" />
        <Toaster name="uploads" position="bottom-left" />
    </v-app>
</template>
