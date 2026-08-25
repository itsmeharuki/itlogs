import { MessageSquare } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'chat-fab-pos';

type Position = { x: number; y: number };

/** Size of the FAB button in px */
const SZ = 56;
/** Safe margin from screen edges */
const MARGIN = 16;
/** Header height (mobile) */
const TOP_SAFE = 64;
/** Bottom nav height */
const BOTTOM_SAFE = 88;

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

/** Clamp x/y so the FAB stays fully visible on screen */
function clamp(x: number, y: number): Position {
    const maxX = window.innerWidth - SZ - MARGIN;
    const maxY = window.innerHeight - SZ - MARGIN;
    return {
        x: Math.max(MARGIN, Math.min(maxX, x)),
        y: Math.max(TOP_SAFE, Math.min(maxY, y)),
    };
}

/** Snap to the nearest corner */
function snapToCorner(x: number, y: number): Position {
    const maxX = window.innerWidth - SZ - MARGIN;
    const maxY = window.innerHeight - SZ - MARGIN;

    const snapX = x < window.innerWidth / 2 ? MARGIN : maxX;
    const snapY = y < window.innerHeight / 2 ? TOP_SAFE : maxY;

    return { x: snapX, y: snapY };
}

export function FloatingChatFAB() {
    const [pos, setPos] = useState<Position>(() => {
        const saved = getSavedPosition();
        if (saved) return clamp(saved.x, saved.y);
        // Default: bottom-right
        return clamp(window.innerWidth - SZ - MARGIN, window.innerHeight - SZ - MARGIN);
    });
    const [dragging, setDragging] = useState(false);
    const dragRef = useRef(false);
    const startRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
    const movedRef = useRef(false);

    /* ── Touch handlers ── */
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

        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            movedRef.current = true;
            setDragging(true);
        }

        setPos(clamp(startRef.current.posX + dx, startRef.current.posY + dy));
    }, []);

    const handleTouchEnd = useCallback(() => {
        dragRef.current = false;
        setDragging(false);
        setPos((prev) => {
            const snapped = snapToCorner(prev.x, prev.y);
            savePosition(snapped);
            return snapped;
        });
    }, []);

    /* ── Mouse handlers (for desktop preview / testing) ── */
    const mouseStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
    const mouseDown = useRef(false);

    const handleMouseDown = useCallback(
        (e: React.MouseEvent) => {
            e.preventDefault();
            mouseStartRef.current = { x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y };
            mouseDown.current = true;
            movedRef.current = false;
        },
        [pos],
    );

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!mouseDown.current) return;
            const dx = e.clientX - mouseStartRef.current.x;
            const dy = e.clientY - mouseStartRef.current.y;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                movedRef.current = true;
                setDragging(true);
            }
            setPos(clamp(mouseStartRef.current.posX + dx, mouseStartRef.current.posY + dy));
        };

        const onUp = () => {
            if (!mouseDown.current) return;
            mouseDown.current = false;
            setDragging(false);
            setPos((prev) => {
                const snapped = snapToCorner(prev.x, prev.y);
                savePosition(snapped);
                return snapped;
            });
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);

        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
    }, []);

    /* ── Handle window resize ── */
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
            className="fixed z-[999] md:hidden select-none"
            style={{
                left: pos.x,
                top: pos.y,
                width: SZ,
                height: SZ,
                touchAction: 'none',
                transition: dragging ? 'none' : 'left 0.3s ease, top 0.3s ease',
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
        >
            <button
                type="button"
                className={`flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/30 transition-transform ${dragging ? 'scale-90 opacity-90' : 'active:scale-90'}`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
            >
                <MessageSquare className="size-6 fill-white/20" />
            </button>
        </div>
    );
}
