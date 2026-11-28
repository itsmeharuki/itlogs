import { usePage } from '@inertiajs/react';
import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { VerifyModal } from '@/components/verification/verify-modal';
import type { UserRole } from '@/types';

type VerifyContextValue = {
    openVerify: (role?: UserRole | null) => void;
};

const VerifyContext = createContext<VerifyContextValue | null>(null);

export function VerifyProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState<UserRole | null>(null);

    return (
        <VerifyContext.Provider
            value={{
                openVerify: (activeRole) => {
                    setRole(activeRole ?? null);
                    setOpen(true);
                },
            }}
        >
            {children}
            <VerifyModal open={open} onOpenChange={setOpen} role={role} />
        </VerifyContext.Provider>
    );
}

export function useVerify(): { openVerify: () => void } {
    const context = useContext(VerifyContext);
    const role = usePage().props.auth.user?.role;

    if (!context) {
        throw new Error('useVerify must be used within a VerifyProvider.');
    }

    return { openVerify: () => context.openVerify(role) };
}
