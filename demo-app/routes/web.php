<?php

use App\Notifications\DemoNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use InertiaUI\Notifications\Announcement;
use InertiaUI\Notifications\Inbox;
use InertiaUI\Notifications\InboxMessage;
use InertiaUI\Notifications\Toast;
use InertiaUI\Notifications\ToastAction;

Route::get('/', fn () => Inertia::render('Toasts'))->name('toasts');

// Every notification on a page of its own, loaded page by page with Inertia's infinite scroll
Route::get('/notifications', fn () => Inertia::render('Notifications', Inbox::page()))->name('notifications');

Route::get('/preferences', fn () => Inertia::render('Preferences'))->name('preferences');

// The JSON endpoints of the notification center. Every demo request is signed in as the demo user.
Route::inertiaNotifications();

Route::prefix('demo')->name('demo.')->group(function () {
    Route::post('toasts', function (Request $request) {
        $scenario = $request->validate([
            'scenario' => ['required', 'in:success,info,warning,error,persistent,multiple,action,undo,image,progress,custom'],
        ])['scenario'];

        match ($scenario) {
            'success' => Toast::success('Profile saved')->description('Your changes are live.')->flash(),
            'info' => Toast::info('New version available')->description('Reload the page to get the latest features.')->flash(),
            'warning' => Toast::warning('Storage almost full')->description('You have used 90% of your quota.')->flash(),
            'error' => Toast::error('Payment failed')->description('Your card was declined.')->flash(),
            'persistent' => Toast::make('Export queued')->description('This toast stays until you dismiss it.')->persistent()->flash(),
            'multiple' => [
                Toast::success('Invoice sent')->flash(),
                Toast::info('A copy was sent to your email')->flash(),
            ],
            'action' => Toast::success('Invoice sent')->description('Sent to billing@acme.test.')->action('View notifications', '/notifications')->flash(),
            'undo' => Toast::make('Message archived')
                ->action(ToastAction::make('Undo')->post('/demo/messages/restore')->preserveScroll())
                ->flash(),
            'image' => Toast::info('Sophie Martin commented')
                ->description('Looks great, ship it!')
                ->image('/avatars/sophie.svg')
                ->flash(),
            'progress' => Toast::loading('Importing contacts…')
                ->id('import')
                ->description('480 of 1,204 contacts')
                ->progress(0.4)
                ->flash(),
            // A custom type: the Toaster in the layout has an icon and a color for it
            'custom' => Toast::make('Deployed to production', 'deployment')->description('Version 2.4.0 is live.')->flash(),
        };

        return back();
    })->name('toasts');

    // Replaces the loading toast of the "progress" scenario in place, because both use the same ID
    Route::post('imports/finish', fn () => back()->toast(
        Toast::success('Contacts imported')->id('import')->description('1,204 contacts were added.'),
    ))->name('imports.finish');

    Route::post('messages/restore', function () {
        usleep(400_000);

        return back()->toast(Toast::success('Message restored'));
    })->name('messages.restore');

    // A JSON endpoint for useHttp: the toast travels in a response header
    Route::post('api/archive', function () {
        Toast::success('Archived from a JSON endpoint')->description('Sent in a response header.')->flash();

        return response()->json(['archived' => true]);
    })->name('api.archive');

    // For toast.promise() with an Inertia visit
    Route::post('slow', function (Request $request) {
        usleep(600_000);

        if ($request->boolean('fail')) {
            throw ValidationException::withMessages(['name' => 'The name field is required.']);
        }

        return back();
    })->name('slow');

    // Failed requests show error toasts, because the demo enables them in initNotifications()
    Route::post('errors/{status}', fn (int $status) => abort($status))->whereNumber('status')->name('errors');

    Route::post('notifications', function (Request $request) {
        $scenario = $request->validate([
            'scenario' => ['required', 'in:'.implode(',', [...DemoNotification::SCENARIOS, 'many', 'replies'])],
        ])['scenario'];

        if ($scenario === 'many') {
            DemoNotification::fill($request->user(), 30);
        } elseif ($scenario === 'replies') {
            foreach (['Sophie Martin', 'Maria Garcia', 'Noah Fischer'] as $actor) {
                $request->user()->notify(new DemoNotification('comment', 42, $actor));
            }
        } else {
            $request->user()->notify(new DemoNotification($scenario, random_int(2, 99)));
        }

        return back();
    })->name('notifications');

    // What a broadcast carries: the stored notification as the browser receives it, which the demo hands to receive()
    Route::post('arrivals', function (Request $request) {
        $message = InboxMessage::make('Liam Chen mentioned you')
            ->body('Added in the browser with receive(), as a broadcast over Laravel Echo would.')
            ->actor(name: 'Liam Chen')
            ->category('comments')
            ->url('/notifications');

        $notification = Inbox::record($request->user(), (string) Str::uuid(), DemoNotification::class, $message);

        return response()->json(['notification' => $notification->toInboxArray()]);
    })->name('arrivals');

    // Announcements are stored once and show in the notification center of every user
    Route::post('announcements', function () {
        Announcement::make('Scheduled maintenance on Sunday')
            ->body('The app is read-only from 02:00 to 03:00 UTC.')
            ->action('Preferences', '/preferences')
            ->publish();

        return back();
    })->name('announcements');

    // The action of the invoice notification
    Route::post('receipts', function () {
        usleep(400_000);

        return back()->toast(Toast::success('Receipt sent'));
    })->name('receipts');
});
