import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export function PageTransition({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const onStart = () => {
            setLoading(true);
            setVisible(true);
        };

        const onFinish = () => {
            timeoutRef.current = setTimeout(() => {
                setLoading(false);
                setTimeout(() => setVisible(false), 400);
            }, 600);
        };

        const listeners = [
            router.on('start', onStart),
            router.on('finish', onFinish),
        ];

        return () => {
            listeners.forEach((l) => l());
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    return (
        <>
            {children}

            {visible && (
                <div
                    className={`pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-500 ${
                        loading ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                        backgroundColor: 'rgba(246, 242, 234, 0.75)',
                    }}
                >
                    {/* Mascot */}
                    <img
                        src="/images/mascot.png"
                        alt="ItLogs"
                        className={`size-24 drop-shadow-lg sm:size-28 ${
                            loading
                                ? 'animate-[brandBounceIn_0.6s_ease-out_forwards]'
                                : 'opacity-0 scale-90'
                        }`}
                    />

                    {/* ItLogs text */}
                    <p
                        className={`mt-4 font-cartoon text-3xl font-bold tracking-wider uppercase sm:text-4xl ${
                            loading
                                ? 'animate-[brandBounceIn_0.6s_ease-out_0.2s_forwards] opacity-0'
                                : 'opacity-0 translate-y-2'
                        }`}
                    >
                        <span className="text-zinc-900">It</span>
                        <span className="text-orange-600">Logs</span>
                    </p>
                </div>
            )}
        </>
    );
}
