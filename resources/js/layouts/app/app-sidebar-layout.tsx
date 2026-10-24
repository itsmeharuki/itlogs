import { ChatBot } from '@/components/chat/chat-bot';
import { AppContent } from '@/components/layout/app-content';
import { AppShell } from '@/components/layout/app-shell';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { MobileHeader } from '@/components/layout/mobile-header';
import { MobileNav } from '@/components/layout/mobile-nav';
import { useChat } from '@/contexts/chat-context';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({ children }: AppLayoutProps) {
    const { open, setOpen } = useChat();

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="m-0! overflow-x-clip rounded-none! shadow-none! md:m-0! dark:bg-background/65"
                style={{ backgroundColor: '#F6F2EA' }}
            >
                <div className="sticky top-0 z-40 md:hidden">
                    <MobileHeader />
                </div>
                {/* Bottom padding on mobile keeps content clear of the tab bar */}
                <div className="flex-1 bg-grid-paper px-4 py-4 pb-24 sm:px-5 sm:py-6 lg:px-8 lg:py-8 lg:pb-8">
                    {children}
                </div>
            </AppContent>
            <MobileNav />

            {/* Desktop ChatBot Modal — only rendered on md+ screens */}
            <div className="hidden md:block">
                <ChatBot open={open} onOpenChange={setOpen} />
            </div>
        </AppShell>
    );
}
