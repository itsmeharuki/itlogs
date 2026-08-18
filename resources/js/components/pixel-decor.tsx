import { cn } from '@/lib/utils';

/* Detailed pixel-art shapes. Each '#' is one "pixel" rendered as an SVG
 * rect. Every icon has two passes:
 *   - yellow: the main body color
 *   - orange: accent details (egg highlight, hen comb + beak)
 * Trucks are all-orange with yellow left empty. A black outline pass is
 * computed from the union of both so every icon gets a chunky cartoon
 * border, matching the app's 3-color system (black / orange / yellow).
 */

/* Egg - classic oval, pointed at the top, with an orange highlight arc on
 * the upper-right so the rounded shape reads clearly. */
const EGG_YELLOW = [
    '....####....',
    '...######...',
    '..########..',
    '.##########.',
    '.##########.',
    '############',
    '############',
    '.##########.',
    '.##########.',
    '..########..',
    '...######...',
    '....####....',
    '.....##.....',
];

const EGG_ORANGE = [
    '............',
    '......##....',
    '.....###....',
    '....###.....',
    '....##......',
    '............',
    '............',
    '............',
    '............',
    '............',
    '............',
    '............',
    '............',
];

/* Truck - cargo box at the back, cab with a windshield gap at the front,
 * full-width bumper, and two wheels underneath. */
const TRUCK_YELLOW: string[] = [];

const TRUCK_ORANGE = [
    '....###########..',
    '....###########..',
    '####.##########..',
    '####..#########..',
    '################.',
    '.###.........###.',
    '.###.........###.',
];

/* Hen - comb and beak (orange) on the head, round body, tail, two legs. */
const HEN_YELLOW = [
    '..####.......',
    '..####.......',
    '.#######.....',
    '.#########...',
    '##########...',
    '.###########.',
    '..#########..',
    '..###..###...',
    '..###..###...',
];

const HEN_ORANGE = [
    '..####.......',
    '..####.......',
    '..........##.',
    '.........##..',
    '............',
    '............',
    '............',
    '............',
    '............',
];

type PixelIconProps = {
    type: 'egg' | 'truck' | 'hen';
    className?: string;
};

const PIXEL_ICONS: Record<
    'egg' | 'truck' | 'hen',
    { yellow: string[]; orange: string[] }
> = {
    egg: { yellow: EGG_YELLOW, orange: EGG_ORANGE },
    truck: { yellow: TRUCK_YELLOW, orange: TRUCK_ORANGE },
    hen: { yellow: HEN_YELLOW, orange: HEN_ORANGE },
};

function PixelIcon({ type, className }: PixelIconProps) {
    const { yellow, orange } = PIXEL_ICONS[type];
    const rows = Math.max(yellow.length, orange.length);
    const cols = Math.max(
        ...yellow.map((row) => row.length),
        ...orange.map((row) => row.length),
    );

    const outline: string[] = [];
    for (let y = 0; y < rows; y++) {
        let line = '';
        for (let x = 0; x < cols; x++) {
            const yRow = (yellow[y] ?? '').padEnd(cols, '.');
            const oRow = (orange[y] ?? '').padEnd(cols, '.');
            line += yRow[x] === '#' || oRow[x] === '#' ? '#' : '.';
        }
        outline.push(line);
    }

    return (
        <svg
            viewBox={`0 0 ${cols} ${rows}`}
            className={className}
            aria-hidden="true"
            shapeRendering="crispEdges"
        >
            {/* Outline pass: every pixel expanded by 0.25 cell in black so
                the icon gets a chunky cartoon border. */}
            <g className="fill-zinc-900">
                {outline.flatMap((row, y) =>
                    row.split('').map((cell, x) =>
                        cell === '#' ? (
                            <rect
                                key={`o-${x}-${y}`}
                                x={x - 0.25}
                                y={y - 0.25}
                                width={1.5}
                                height={1.5}
                            />
                        ) : null,
                    ),
                )}
            </g>
            {/* Yellow pass: main body color. */}
            <g className="fill-yellow-400">
                {yellow.flatMap((row, y) =>
                    row.split('').map((cell, x) =>
                        cell === '#' ? (
                            <rect key={`y-${x}-${y}`} x={x} y={y} width={1} height={1} />
                        ) : null,
                    ),
                )}
            </g>
            {/* Orange pass: accents (and the whole truck). */}
            <g className="fill-orange-500">
                {orange.flatMap((row, y) =>
                    row.split('').map((cell, x) =>
                        cell === '#' ? (
                            <rect key={`o-${x}-${y}`} x={x} y={y} width={1} height={1} />
                        ) : null,
                    ),
                )}
            </g>
        </svg>
    );
}

/* Full layout (marketing pages: home / about / contact) - 8 decorations
 * scattered across the ENTIRE page: corners, edges AND the middle band so
 * the background stays balanced on tall screens. The `pos` classes
 * (left/right/top/bottom) live on the absolutely-positioned wrapper; the
 * `icon` classes (size/rotate/opacity/blur) live on the svg. Each icon has
 * a permanent blur - the depth-of-field look where the decorations feel
 * like they sit far behind the content. Bigger icons are closer, so they
 * get less blur; smaller icons fade further back with more blur. */
const SCATTER_FULL: {
    type: 'egg' | 'truck' | 'hen';
    pos: string;
    icon: string;
}[] = [
    {
        type: 'egg',
        pos: 'left-[4%] top-[12%]',
        icon: 'size-16 -rotate-12 opacity-80 blur-[54px] sm:size-20',
    },
    {
        type: 'truck',
        pos: 'right-[6%] top-[16%]',
        icon: 'size-24 rotate-6 opacity-70 blur-[50px] sm:size-28',
    },
    {
        type: 'hen',
        pos: 'left-[8%] bottom-[16%]',
        icon: 'size-18 rotate-6 opacity-80 blur-[56px] sm:size-22',
    },
    {
        type: 'egg',
        pos: 'right-[10%] bottom-[20%]',
        icon: 'size-14 rotate-12 opacity-75 blur-[58px] sm:size-16',
    },
    {
        type: 'hen',
        pos: 'right-[30%] top-[6%]',
        icon: 'size-14 -rotate-6 opacity-60 blur-[62px] sm:size-16',
    },
    /* Middle band - fills the empty centre so the background feels balanced */
    {
        type: 'truck',
        pos: 'left-[30%] top-[32%]',
        icon: 'size-16 rotate-3 opacity-60 blur-[52px] sm:size-20',
    },
    {
        type: 'egg',
        pos: 'right-[26%] bottom-[30%]',
        icon: 'size-12 rotate-8 opacity-65 blur-[60px] sm:size-14',
    },
    {
        type: 'hen',
        pos: 'left-[16%] top-[52%]',
        icon: 'size-12 -rotate-10 opacity-55 blur-[64px] sm:size-14',
    },
];

type PixelDecorProps = {
    /** 'full' (marketing pages) scatters 8 icons; 'clean' renders nothing
     * (used when the page should stay minimal, e.g. auth screens). */
    variant?: 'full' | 'clean';
};

/**
 * Scattered pixel-art eggs, trucks and hens permanently blurred behind the
 * page content for a depth-of-field look. Pure decoration - pointer-events-
 * none and rendered behind the main content (negative z-index).
 */
export default function PixelDecor({ variant = 'full' }: PixelDecorProps) {
    if (variant === 'clean') {
        return null;
    }

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
            {SCATTER_FULL.map((item, index) => (
                <div
                    key={index}
                    className={cn('absolute animate-pixel-spin', item.pos)}
                >
                    <PixelIcon
                        type={item.type}
                        className={cn(
                            item.icon,
                            'drop-shadow-[2px_2px_0_rgba(24,24,27,0.25)]',
                        )}
                    />
                </div>
            ))}
        </div>
    );
}
