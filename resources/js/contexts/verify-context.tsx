import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { VerifyModal } from '@/components/verification/verify-modal';

type VerifyContextValue = {
    openVerify: () => void;
};

const VerifyContext = createContext<VerifyContextValue | null>(null);

export function VerifyProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);

    return (
        <VerifyContext.Provider value={{ openVerify: () => setOpen(true) }}>
            {children}
            <VerifyModal open={open} onOpenChange={setOpen} />
        </VerifyContext.Provider>
    );
}

export function useVerify(): VerifyContextValue {
    const context = useContext(VerifyContext);

    if (!context) {
        throw new Error('useVerify must be used within a VerifyProvider.');
    }

    return context;
}
