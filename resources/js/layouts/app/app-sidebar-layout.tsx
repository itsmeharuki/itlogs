import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { ChatBot } from '@/components/chat-bot';
import { MobileNav } from '@/components/mobile-nav';
import { useChat } from '@/contexts/chat-context';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs: _breadcrumbs = [],
}: AppLayoutProps) {
    const { open, setOpen } = useChat();

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="overflow-x-clip dark:bg-background/65 m-0! md:m-0! rounded-none! shadow-none!" style={{ backgroundColor: '#F6F2EA' }}
            >
                {/* Bottom padding on mobile keeps content clear of the tab bar */}
                <div className="flex-1 bg-grid-paper px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
                    {children}
                </div>
            </AppContent>
            <MobileNav />
            <ChatBot open={open} onOpenChange={setOpen} />
        </AppShell>
    );
}
