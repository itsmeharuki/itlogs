import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ChatProvider } from '@/contexts/chat-context';
import { PageTransition } from '@/components/layout/page-transition';
import { VerifyProvider } from '@/contexts/verify-context';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import ConsumerLayout from '@/layouts/consumer-layout';
import MarketingLayout from '@/layouts/marketing-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'about':
            case name === 'contact':
            case name === 'privacy':
            case name === 'terms':
                return MarketingLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('consumer/'):
                return ConsumerLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <PageTransition>
                <TooltipProvider delayDuration={0}>
                    <VerifyProvider>
                        <ChatProvider>
                            {app}
                            <Toaster />
                        </ChatProvider>
                    </VerifyProvider>
                </TooltipProvider>
            </PageTransition>
        );
    },
    progress: {
        color: '#F97316',
    },
});

// This will set light / dark mode on load...
initializeTheme();
