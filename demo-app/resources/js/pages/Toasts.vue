<script setup lang="ts">
import { toast } from '@inertia-vuetify/notifications';
import { Head, router, useHttp } from '@inertiajs/vue3';
import { ref } from 'vue';

const dialog = ref(false);
const http = useHttp();

const flash = (scenario: string) => router.post('/demo/toasts', { scenario }, { preserveScroll: true });

const serverToasts = [
    { scenario: 'success', label: 'Success', color: 'success' },
    { scenario: 'info', label: 'Info', color: 'info' },
    { scenario: 'warning', label: 'Warning', color: 'warning' },
    { scenario: 'error', label: 'Error', color: 'error' },
    { scenario: 'persistent', label: 'Persistent' },
    { scenario: 'multiple', label: 'Two at once' },
    { scenario: 'action', label: 'With a link' },
    { scenario: 'undo', label: 'Undo action' },
    { scenario: 'image', label: 'With an avatar' },
    { scenario: 'custom', label: 'Custom type' },
];

function promiseToast(fail: boolean) {
    toast.promise(new Promise((resolve, reject) => setTimeout(fail ? reject : resolve, 1500)), {
        loading: 'Generating report…',
        success: { title: 'Report ready', description: 'It was sent to your inbox.' },
        error: 'The report could not be generated',
    });
}

function trackedVisit(fail: boolean) {
    router.post('/demo/slow', { fail }, toast.track({ loading: 'Saving…', success: 'Saved', error: 'Check the form' }, { preserveScroll: true }));
}

function callbackToast() {
    toast('Draft discarded', {
        actions: [
            { label: 'Undo', onClick: () => new Promise((resolve) => setTimeout(resolve, 800)).then(() => toast.success('Draft restored')) },
            { label: 'Keep', event: 'demo:kept', keepOpen: true },
        ],
    });
}

function uploadToast() {
    toast.loading('Uploading photo.jpg…', { toaster: 'uploads', id: 'upload' });
    setTimeout(() => toast.success('photo.jpg uploaded', { toaster: 'uploads', id: 'upload' }), 2000);
}
</script>

<template>
    <Head title="Toasts" />

    <h1 class="text-h4 mb-2">Toasts</h1>
    <p class="text-medium-emphasis mb-6">
        Flashed from Laravel with <code>Toast::success('…')->flash()</code>, or shown from the browser with <code>toast()</code>.
    </p>

    <v-card title="From Laravel" subtitle="Each button posts to a route that flashes a toast and redirects back" class="mb-6">
        <v-card-text class="d-flex flex-wrap ga-2">
            <v-btn v-for="item in serverToasts" :key="item.scenario" :color="item.color" variant="tonal" @click="flash(item.scenario)">
                {{ item.label }}
            </v-btn>
        </v-card-text>
    </v-card>

    <v-card title="Replacing a toast" subtitle="Both toasts share an ID, so the second takes the place of the first" class="mb-6">
        <v-card-text class="d-flex flex-wrap ga-2">
            <v-btn variant="tonal" @click="flash('progress')">Start import</v-btn>
            <v-btn variant="tonal" @click="router.post('/demo/imports/finish', {}, { preserveScroll: true })">Finish import</v-btn>
        </v-card-text>
    </v-card>

    <v-card title="From the browser" class="mb-6">
        <v-card-text class="d-flex flex-wrap ga-2">
            <v-btn variant="tonal" @click="toast('Settings copied to clipboard')">Plain</v-btn>
            <v-btn variant="tonal" @click="toast.info('You have a new follower')">Same toast again</v-btn>
            <v-btn variant="tonal" @click="promiseToast(false)">Promise</v-btn>
            <v-btn variant="tonal" @click="promiseToast(true)">Failing promise</v-btn>
            <v-btn variant="tonal" @click="trackedVisit(false)">Tracked visit</v-btn>
            <v-btn variant="tonal" @click="trackedVisit(true)">Failing visit</v-btn>
            <v-btn variant="tonal" @click="callbackToast">Callback and event actions</v-btn>
            <v-btn variant="tonal" @click="toast.success('Pinned to the top', { position: 'top-center' })">Other position</v-btn>
            <v-btn variant="tonal" @click="uploadToast">Named toaster</v-btn>
            <v-btn variant="tonal" @click="toast.dismiss()">Dismiss all</v-btn>
        </v-card-text>
    </v-card>

    <v-card title="JSON endpoints and failed requests" class="mb-6">
        <v-card-text class="d-flex flex-wrap ga-2">
            <v-btn variant="tonal" :loading="http.processing" @click="http.post('/demo/api/archive')">useHttp request</v-btn>
            <v-btn variant="tonal" color="error" @click="router.post('/demo/errors/403')">403</v-btn>
            <v-btn variant="tonal" color="error" @click="router.post('/demo/errors/419')">419</v-btn>
            <v-btn variant="tonal" color="error" @click="router.post('/demo/errors/500')">500</v-btn>
        </v-card-text>
    </v-card>

    <v-card title="Above dialogs" subtitle="Toasts stay usable while a dialog is open">
        <v-card-text>
            <v-btn variant="tonal" @click="dialog = true">Open dialog</v-btn>
        </v-card-text>
    </v-card>

    <v-dialog v-model="dialog" max-width="420">
        <v-card title="A dialog">
            <v-card-text>Show a toast from here, then use its buttons. The dialog stays open.</v-card-text>
            <v-card-actions>
                <v-btn @click="callbackToast">Show toast</v-btn>
                <v-spacer />
                <v-btn @click="dialog = false">Close</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>
