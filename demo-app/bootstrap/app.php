<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SignInDemoUser;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use InertiaUI\Notifications\Http\Middleware\AddFlashedToastsToResponseHeaders;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Prepended, because Laravel moves the auth middleware ahead of the appended ones
        $middleware->web(prepend: [SignInDemoUser::class], append: [
            // Reads the final response after Inertia, to send toasts of JSON endpoints in a header
            AddFlashedToastsToResponseHeaders::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
