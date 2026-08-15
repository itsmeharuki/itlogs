import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { MobileNav } from '@/components/mobile-nav';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="overflow-x-hidden dark:bg-background/65"
            >
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {/* Bottom padding on mobile keeps content clear of the tab bar */}
                <div className="flex-1 bg-grid-paper px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
                    {children}
                </div>
            </AppContent>
            <MobileNav />
        </AppShell>
    );
}
