import { MessageSquare } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'chat-fab-position';

type Position = { x: number; y: number };

function getSavedPosition(): Position | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function savePosition(pos: Position) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pos));
    } catch {
        // ignore
    }
}

export function FloatingChatFAB() {
    const [pos, setPos] = useState<Position>(() => {
        const saved = getSavedPosition();
        if (saved) return saved;
        // Default: bottom-right above the nav bar
        return { x: window.innerWidth - 72, y: window.innerHeight - 160 };
    });
    const [dragging, setDragging] = useState(false);
    const dragRef = useRef(false);
    const startRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
    const movedRef = useRef(false);

    const handleTouchStart = useCallback(
        (e: React.TouchEvent) => {
            const touch = e.touches[0];
            startRef.current = {
                x: touch.clientX,
                y: touch.clientY,
                posX: pos.x,
                posY: pos.y,
            };
            dragRef.current = true;
            movedRef.current = false;
        },
        [pos],
    );

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (!dragRef.current) return;
        const touch = e.touches[0];
        const dx = touch.clientX - startRef.current.x;
        const dy = touch.clientY - startRef.current.y;

        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
            movedRef.current = true;
            setDragging(true);
        }

        const newX = Math.max(16, Math.min(window.innerWidth - 72, startRef.current.posX + dx));
        const newY = Math.max(80, Math.min(window.innerHeight - 160, startRef.current.posY + dy));
        setPos({ x: newX, y: newY });
    }, []);

    const handleTouchEnd = useCallback(() => {
        dragRef.current = false;
        setDragging(false);
        savePosition(pos);
    }, [pos]);

    // Snap to nearest edge on mount
    useEffect(() => {
        const halfScreen = window.innerWidth / 2;
        setPos((prev) => ({
            x: prev.x < halfScreen ? 16 : window.innerWidth - 72,
            y: prev.y,
        }));
    }, []);

    const handleClick = useCallback(() => {
        if (movedRef.current) return;
        window.location.href = '/chat';
    }, []);

    return (
        <div
            className="fixed z-[999] md:hidden"
            style={{
                left: pos.x,
                top: pos.y,
                touchAction: 'none',
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={handleClick}
        >
            <button
                type="button"
                className={`flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/30 transition-transform ${dragging ? 'scale-95' : 'active:scale-95'}`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
            >
                <MessageSquare className="size-6 fill-white/20" />
            </button>
        </div>
    );
}
