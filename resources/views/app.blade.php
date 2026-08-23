<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta
            name="viewport"
            content="width=device-width, initial-scale=1, viewport-fit=cover"
        >

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html, body {
                background-color: oklch(1 0 0);
                overflow-x: clip;
                scrollbar-width: none;
            }
            html::-webkit-scrollbar, body::-webkit-scrollbar {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
            }
        </style>
        <script>
            /* Prevent scrollbar flash: lock scroll during initial render,
               unlock once fonts + layout have settled. */
            document.documentElement.style.overflow = 'hidden clip';
            window.addEventListener('load', function() {
                document.documentElement.style.overflow = '';
            });
        </script>

        <link rel="icon" href="/images/Itlogs.png" type="image/png">
        <link rel="apple-touch-icon" href="/images/Itlogs.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
