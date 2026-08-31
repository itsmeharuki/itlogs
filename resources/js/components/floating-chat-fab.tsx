import { MessageSquare } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'chat-fab-pos';

type Position = { x: number; y: number };

const SZ = 64;
const MARGIN = 12;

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
        /* ignore */
    }
}

function clamp(x: number, y: number): Position {
    return {
        x: Math.max(MARGIN, Math.min(window.innerWidth - SZ - MARGIN, x)),
        y: Math.max(MARGIN, Math.min(window.innerHeight - SZ - MARGIN, y)),
    };
}

export function FloatingChatFAB() {
    const [pos, setPos] = useState<Position>(() => {
        const saved = getSavedPosition();
        if (saved) return clamp(saved.x, saved.y);
        // Default: bottom-right
        return clamp(window.innerWidth - SZ - MARGIN, window.innerHeight - SZ - MARGIN - 88);
    });
    const [dragging, setDragging] = useState(false);
    const dragRef = useRef(false);
    const startRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
    const movedRef = useRef(false);

    /* ── Touch ── */
    const handleTouchStart = useCallback(
        (e: React.TouchEvent) => {
            const t = e.touches[0];
            startRef.current = { x: t.clientX, y: t.clientY, posX: pos.x, posY: pos.y };
            dragRef.current = true;
            movedRef.current = false;
        },
        [pos],
    );

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (!dragRef.current) return;
        const t = e.touches[0];
        const dx = t.clientX - startRef.current.x;
        const dy = t.clientY - startRef.current.y;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
            movedRef.current = true;
            setDragging(true);
        }
        setPos(clamp(startRef.current.posX + dx, startRef.current.posY + dy));
    }, []);

    const handleTouchEnd = useCallback(() => {
        dragRef.current = false;
        setDragging(false);
        setPos((prev) => {
            savePosition(prev);
            return prev;
        });
    }, []);

    /* ── Mouse ── */
    const mouseStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
    const mouseDown = useRef(false);

    const handleMouseDown = useCallback(
        (e: React.MouseEvent) => {
            e.preventDefault();
            mouseStart.current = { x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y };
            mouseDown.current = true;
            movedRef.current = false;
        },
        [pos],
    );

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!mouseDown.current) return;
            const dx = e.clientX - mouseStart.current.x;
            const dy = e.clientY - mouseStart.current.y;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                movedRef.current = true;
                setDragging(true);
            }
            setPos(clamp(mouseStart.current.posX + dx, mouseStart.current.posY + dy));
        };

        const onUp = () => {
            if (!mouseDown.current) return;
            mouseDown.current = false;
            setDragging(false);
            setPos((prev) => {
                savePosition(prev);
                return prev;
            });
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
    }, []);

    /* ── Resize: keep within bounds ── */
    useEffect(() => {
        const onResize = () => setPos((prev) => clamp(prev.x, prev.y));
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const handleClick = useCallback(() => {
        if (movedRef.current) return;
        window.location.href = '/chat';
    }, []);

    return (
        <div
            className="fixed z-40 md:hidden select-none"
            style={{
                left: pos.x,
                top: pos.y,
                width: SZ,
                height: SZ,
                touchAction: 'none',
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
        >
            <button
                type="button"
                className={`flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/30 transition-transform ${dragging ? 'scale-90 opacity-90' : 'active:scale-90'}`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
            >
                <span className="absolute inset-0 animate-[glow-pulse_2.5s_ease-in-out_infinite] rounded-full" />
                <MessageSquare className="size-7 fill-white/20" />
            </button>
        </div>
    );
}
