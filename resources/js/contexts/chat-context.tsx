import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type ChatContextValue = {
    open: boolean;
    openChat: () => void;
    setOpen: (open: boolean) => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);

    return (
        <ChatContext.Provider
            value={{ open, openChat: () => setOpen(true), setOpen }}
        >
            {children}
        </ChatContext.Provider>
    );
}

export function useChat(): ChatContextValue {
    const context = useContext(ChatContext);

    if (!context) {
        throw new Error('useChat must be used within a ChatProvider.');
    }

    return context;
}
