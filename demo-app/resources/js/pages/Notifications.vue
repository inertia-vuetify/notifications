<script setup lang="ts">
import { NotificationList, useNotifications } from '@inertia-vuetify/notifications';
import { Head, router, useHttp } from '@inertiajs/vue3';

const { receive, counts } = useNotifications();

const send = (scenario: string) => router.post('/demo/notifications', { scenario }, { preserveScroll: true });
const announce = () => router.post('/demo/announcements', {}, { preserveScroll: true });

// What a broadcast over Laravel Echo does: the notification shows at once, in the panel and in this list
const arrival = useHttp<Record<string, never>, { notification: unknown }>({});

async function simulateArrival() {
    const { notification } = await arrival.post('/demo/arrivals');

    receive(notification);
}
</script>

<template>
    <Head title="Notifications" />

    <h1 class="text-h4 mb-2">Notifications</h1>
    <p class="text-medium-emphasis mb-6">
        The bell in the top bar opens the notification center. This page lists every notification with
        <code>&lt;NotificationList&gt;</code> and Inertia's infinite scroll. {{ counts.unread }} unread.
    </p>

    <v-card title="Send a notification" subtitle="Stored by Laravel for the demo user" class="mb-6">
        <v-card-text class="d-flex flex-wrap ga-2">
            <v-btn variant="tonal" @click="send('comment')">Comment</v-btn>
            <v-btn variant="tonal" @click="send('invoice')">Invoice with an action</v-btn>
            <v-btn variant="tonal" @click="send('deploy')">Deployment</v-btn>
            <v-btn variant="tonal" @click="send('report')">Report</v-btn>
            <v-btn variant="tonal" @click="send('replies')">Three replies in one thread</v-btn>
            <v-btn variant="tonal" @click="announce">Announcement</v-btn>
            <v-btn variant="tonal" @click="send('many')">30 more</v-btn>
            <v-btn variant="tonal" color="primary" :loading="arrival.processing" @click="simulateArrival">Simulate a real-time arrival</v-btn>
        </v-card-text>
    </v-card>

    <!-- Not a card, which clips its content and so keeps the selection bar from sticking to the viewport -->
    <v-sheet border rounded="lg">
        <NotificationList data="notifications" />
    </v-sheet>
</template>
