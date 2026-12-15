<script setup lang="ts">
import { NotificationPreferences } from '@inertia-vuetify/notifications';
import { Head } from '@inertiajs/vue3';
</script>

<template>
    <Head title="Preferences" />

    <h1 class="text-h4 mb-2">Preferences</h1>
    <p class="text-medium-emphasis mb-6">
        Which categories reach you on which channel, how often digests arrive, and when notifications may interrupt you. Every change saves at once.
    </p>

    <v-card>
        <NotificationPreferences />
    </v-card>
</template>
