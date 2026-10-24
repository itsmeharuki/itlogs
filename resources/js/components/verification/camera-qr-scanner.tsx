import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, FlipHorizontal2, ImageUp } from 'lucide-react';
import {
    useCallback,
    useImperativeHandle,
    useEffect,
    useRef,
    useState,
} from 'react';
import type { MouseEvent, Ref } from 'react';
import { Button } from '@/components/ui/button';

/** focusMode / pointsOfInterest are not yet in TS's DOM typings. */
type FocusCapabilities = MediaTrackCapabilities & {
    focusMode?: string | string[];
    pointsOfInterest?: Array<{ x: number; y: number }> | null;
};

type FocusReticle = { x: number; y: number; id: number };

function supportedFocusModes(caps: FocusCapabilities): string[] {
    const mode = caps.focusMode;

    return Array.isArray(mode) ? mode : mode ? [mode] : [];
}

function supportsTapToFocus(caps: FocusCapabilities): boolean {
    return (
        supportedFocusModes(caps).includes('manual') && !!caps.pointsOfInterest
    );
}

export type CameraQrScannerHandle = {
    /** Starts the camera and begins scanning. Safe to call anytime. */
    start: (facing?: FacingMode) => Promise<boolean>;
    /** Stops the camera and releases the media stream. Safe to call anytime. */
    stop: () => Promise<void>;
};

type FacingMode = 'environment' | 'user';

type Props = {
    /** Return true (or resolve true) when the scanned value was handled.
     *  When false, the scanner resumes so the user can try again. */
    onScan: (raw: string) => boolean | Promise<boolean>;
    /** Removes the card chrome (border + shadow) for use inside a modal. */
    flat?: boolean;
    /** Full-screen mode for mobile — fills entire container. */
    fullScreen?: boolean;
    /** Start the camera automatically on mount — no Start button needed.
     *  Manual controls are hidden while scanning and only reappear on error. */
    autoStart?: boolean;
    /** Imperative handle so the parent can start/stop the camera. */
    ref?: Ref<CameraQrScannerHandle>;
};

type CameraStatus = 'idle' | 'starting' | 'scanning' | 'error';

// html5-qrcode attaches to an element BY ID. Multiple scanners can be mounted
// at once (e.g. a page-local VerifyModal + the global VerifyProvider modal), so
// the id must be unique per instance or the camera renders into the wrong
// element and the preview stays blank.
let scannerInstanceCounter = 0;

function humanizeCameraError(error: unknown): string {
    const message = error instanceof Error ? error.message : String(error);

    if (/NotAllowedError|Permission|denied/i.test(message)) {
        return 'Camera permission denied.';
    }

    if (
        /NotFoundError|no camera|No front camera|navigator.mediaDevices/i.test(
            message,
        )
    ) {
        return 'No camera detected.';
    }

    if (/NotReadableError|in use/i.test(message)) {
        return 'Camera is in use by another app.';
    }

    return 'Camera requires HTTPS or localhost.';
}

export function CameraQrScanner({
    onScan,
    flat = false,
    fullScreen = false,
    autoStart = false,
    ref,
}: Props) {
    // Stable, unique element id for THIS scanner instance (survives re-renders).
    const [scannerElementId] = useState(
        () => `itlogs-camera-scanner-${++scannerInstanceCounter}`,
    );
    const [fileInputId] = useState(() => `${scannerElementId}-file`);
    const [status, setStatus] = useState<CameraStatus>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [facingMode, setFacingMode] = useState<FacingMode>('environment');
    const [focusReticle, setFocusReticle] = useState<FocusReticle | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const mountedRef = useRef(true);
    const reticleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    /** Brief native-camera-style focus square at the tapped position. */
    const flashFocusReticle = useCallback(
        (xPercent: number, yPercent: number) => {
            if (!mountedRef.current) {
                return;
            }

            if (reticleTimerRef.current) {
                clearTimeout(reticleTimerRef.current);
            }

            setFocusReticle({ x: xPercent, y: yPercent, id: Date.now() });
            reticleTimerRef.current = setTimeout(() => {
                if (mountedRef.current) {
                    setFocusReticle(null);
                }
            }, 900);
        },
        [],
    );

    /** Try to keep the camera continuously focused (helps blurry scans). */
    const enableContinuousFocus = useCallback((scanner: Html5Qrcode) => {
        try {
            const caps =
                scanner.getRunningTrackCapabilities() as FocusCapabilities;

            if (!supportedFocusModes(caps).includes('continuous')) {
                return;
            }

            scanner
                .applyVideoConstraints({
                    advanced: [{ focusMode: 'continuous' }],
                } as unknown as MediaTrackConstraints)
                .catch(() => {});
        } catch {
            // Camera is gone / does not expose capabilities — ignore.
        }
    }, []);

    /**
     * Tap-to-focus, like a native phone camera: the camera locks focus on the
     * tapped spot (focusMode 'manual' + pointsOfInterest), then resumes
     * continuous autofocus shortly after.
     */
    const handleTapToFocus = useCallback(
        (event: MouseEvent<HTMLElement>) => {
            const scanner = scannerRef.current;

            if (!scanner?.isScanning) {
                return;
            }

            // Ignore taps on buttons / overlays, not the preview itself.
            const target = event.target as HTMLElement | null;

            if (target?.closest('button')) {
                return;
            }

            const rect = event.currentTarget.getBoundingClientRect();

            if (rect.width === 0 || rect.height === 0) {
                return;
            }

            let x = (event.clientX - rect.left) / rect.width;
            let y = (event.clientY - rect.top) / rect.height;

            x = Math.min(1, Math.max(0, x));
            y = Math.min(1, Math.max(0, y));

            // Front cameras mirror the preview — mirror the point too.
            if (facingMode === 'user') {
                x = 1 - x;
            }

            try {
                const caps =
                    scanner.getRunningTrackCapabilities() as FocusCapabilities;

                if (!supportsTapToFocus(caps)) {
                    return;
                }

                scanner
                    .applyVideoConstraints({
                        advanced: [
                            {
                                focusMode: 'manual',
                                pointsOfInterest: [{ x, y }],
                            },
                        ],
                    } as unknown as MediaTrackConstraints)
                    .then(() => {
                        flashFocusReticle(x * 100, y * 100);

                        // Return to continuous autofocus after the manual lock
                        // so the camera keeps tracking as the code moves.
                        setTimeout(() => {
                            enableContinuousFocus(scanner);
                        }, 1200);
                    })
                    .catch(() => {});
            } catch {
                // Not supported — tapping simply does nothing.
            }
        },
        [facingMode, flashFocusReticle, enableContinuousFocus],
    );

    // Always call the latest onScan from the parent, even from closures
    // created while the camera stream was started.
    const onScanRef = useRef(onScan);
    useEffect(() => {
        onScanRef.current = onScan;
    });

    const stopCamera = useCallback(async (): Promise<void> => {
        const scanner = scannerRef.current;
        scannerRef.current = null;

        if (!scanner) {
            if (mountedRef.current) {
                setStatus('idle');
                setErrorMessage(null);
            }

            return;
        }

        try {
            // stop() is async - only after it resolves is the scanning flag
            // cleared, so clear() must run after the await (clearElement()
            // throws while a scan is still ongoing).
            if (scanner.isScanning) {
                await scanner.stop();
            }

            scanner.clear();
        } catch {
            // Never let the library throw crash the React tree.
        }

        if (mountedRef.current) {
            setStatus('idle');
            setErrorMessage(null);
        }
    }, []);

    const startCamera = useCallback(
        async (facing: FacingMode = 'environment'): Promise<boolean> => {
            if (!mountedRef.current) {
                return false;
            }

            // Release any previous session (e.g. after a paused scan) first.
            if (scannerRef.current) {
                await stopCamera();
            }

            setBusy(true);
            setErrorMessage(null);
            setStatus('starting');

            try {
                const cameras = await Html5Qrcode.getCameras();

                if (!mountedRef.current) {
                    return false;
                }

                if (!cameras || cameras.length === 0) {
                    throw new Error('No camera found');
                }

                const scanner = new Html5Qrcode(scannerElementId, {
                    verbose: false,
                });
                scannerRef.current = scanner;

                await scanner.start(
                    { facingMode: facing },
                    fullScreen
                        ? { fps: 10, qrbox: { width: 250, height: 250 } }
                        : {
                              fps: 10,
                              qrbox: { width: 230, height: 230 },
                              aspectRatio: 1,
                          },
                    (decodedText) => {
                        // Freeze the frame, then hand the payload to the parent.
                        // If the parent did not consume it (e.g. invalid QR), resume.
                        scanner.pause(true);

                        const handled = onScanRef.current(decodedText);

                        if (handled instanceof Promise) {
                            handled.then((consumed) => {
                                if (
                                    !consumed &&
                                    mountedRef.current &&
                                    scanner.isScanning
                                ) {
                                    scanner.resume();
                                }
                            });
                        } else if (!handled) {
                            scanner.resume();
                        }
                    },
                    () => {
                        // Per-frame miss while no QR is in view - not an error.
                    },
                );

                if (mountedRef.current) {
                    setStatus('scanning');
                }

                // Ask the camera to keep itself in focus (no-op if unsupported).
                enableContinuousFocus(scanner);

                return true;
            } catch (error) {
                if (mountedRef.current) {
                    setErrorMessage(humanizeCameraError(error));
                    setStatus('error');
                }

                return false;
            } finally {
                if (mountedRef.current) {
                    setBusy(false);
                }
            }
        },
        [scannerElementId, stopCamera, enableContinuousFocus, fullScreen],
    );

    // Auto-start the camera once the container has painted, so the library
    // can size the video correctly (especially inside modals/overlays).
    useEffect(() => {
        if (!autoStart) {
            return;
        }

        const timer = setTimeout(() => {
            if (mountedRef.current) {
                startCamera().catch(() => {});
            }
        }, 350);

        return () => clearTimeout(timer);
    }, [autoStart, startCamera]);

    // Clear any pending focus reticle on unmount.
    useEffect(() => {
        return () => {
            if (reticleTimerRef.current) {
                clearTimeout(reticleTimerRef.current);
            }
        };
    }, []);

    useImperativeHandle(ref, () => ({ start: startCamera, stop: stopCamera }), [
        startCamera,
        stopCamera,
    ]);

    const flipCamera = async (): Promise<void> => {
        if (!mountedRef.current || busy) {
            return;
        }

        const next: FacingMode =
            facingMode === 'environment' ? 'user' : 'environment';
        const previous = facingMode;

        // If the camera is already live, restart it on the other lens.
        if (scannerRef.current?.isScanning) {
            setStatus('starting');

            const scanner = scannerRef.current;
            scannerRef.current = null;

            try {
                await scanner.stop();
                scanner.clear();
            } catch {
                // Ignore - the new stream is started below.
            }

            const started = await startCamera(next);

            if (started) {
                setFacingMode(next);
            } else {
                setFacingMode(previous);
            }

            return;
        }

        setFacingMode(next);
    };

    const scanImageFile = async (file: File | undefined): Promise<void> => {
        if (!file || !mountedRef.current) {
            return;
        }

        setBusy(true);
        setErrorMessage(null);

        try {
            // A file scan renders its own preview - release any live camera
            // first so both never fight over the same container.
            const live = scannerRef.current;

            if (live && live.isScanning) {
                await live.stop();
                live.clear();
            }

            const scanner = new Html5Qrcode(scannerElementId, {
                verbose: false,
            });
            scannerRef.current = scanner;

            const decodedText = await scanner.scanFile(file, false);
            const handled = onScanRef.current(decodedText);

            if (!handled) {
                scanner.clear();
                scannerRef.current = null;
            }
        } catch {
            if (mountedRef.current) {
                setErrorMessage('No QR code found in that image.');
                setStatus('error');
            }
        } finally {
            if (mountedRef.current) {
                setBusy(false);
            }
        }
    };

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;

            // Release the camera whenever the component unmounts. NEVER call
            // clear() while a scan is ongoing - clearElement() throws
            // synchronously and would crash the whole React tree (blank page).
            // stop() cleans up its own UI once its async close resolves.
            const scanner = scannerRef.current;
            scannerRef.current = null;

            if (!scanner) {
                return;
            }

            try {
                if (scanner.isScanning) {
                    scanner.stop().catch(() => {});
                } else {
                    scanner.clear();
                }
            } catch {
                // Swallow any library throw - never crash the app.
            }
        };
    }, []);

    const isLive = status === 'scanning';

    return (
        <div
            className={`${fullScreen ? 'absolute inset-0 h-full w-full' : 'mx-auto w-full max-w-sm overflow-hidden'} ${flat ? 'rounded-2xl' : 'rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800'}`}
        >
            <div
                className={`relative h-full w-full cursor-crosshair touch-manipulation bg-zinc-900 ${fullScreen ? '' : 'aspect-square'}`}
                onClick={handleTapToFocus}
            >
                <div
                    id={scannerElementId}
                    className="itlogs-camera-scanner absolute inset-0 h-full w-full"
                />

                {/* Tap-to-focus reticle (native camera look) */}
                {focusReticle && (
                    <div
                        key={focusReticle.id}
                        className="pointer-events-none absolute z-20 size-16 -translate-x-1/2 -translate-y-1/2 animate-[focusReticle_0.7s_ease-out_forwards] rounded-sm border-2 border-yellow-300 shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                        style={{
                            left: `${focusReticle.x}%`,
                            top: `${focusReticle.y}%`,
                        }}
                    />
                )}

                {/* Flip camera - shown only while the camera is live */}
                {isLive && (
                    <button
                        type="button"
                        onClick={flipCamera}
                        disabled={busy}
                        aria-label="Switch camera"
                        title={
                            facingMode === 'environment'
                                ? 'Use front camera'
                                : 'Use back camera'
                        }
                        className="absolute top-2 right-2 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 transition-all hover:bg-yellow-100 disabled:opacity-50 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/25"
                    >
                        <FlipHorizontal2 className="size-5 stroke-[2.5]" />
                    </button>
                )}

                {status === 'idle' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
                        <Camera className="size-8 stroke-[2.5] text-zinc-100" />
                        <p className="font-pixel text-lg tracking-wide text-zinc-100">
                            Start the camera to scan a label
                        </p>
                    </div>
                )}

                {status === 'starting' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <p className="animate-pulse font-pixel text-lg tracking-wide text-yellow-400">
                            Starting...
                        </p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-900/90 p-4 text-center">
                        <CameraOff className="size-8 stroke-[2.5] text-zinc-100" />
                        <p className="font-pixel text-lg tracking-wide text-zinc-100">
                            {errorMessage}
                        </p>
                    </div>
                )}
            </div>

            {!fullScreen && (!autoStart || status === 'error') && (
                <div className="flex flex-col gap-2 p-3">
                    {isLive ? (
                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={stopCamera}
                            className="flex-1"
                        >
                            <CameraOff className="size-5 stroke-[2.5]" />
                            Stop
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            size="lg"
                            onClick={() => startCamera(facingMode)}
                            disabled={busy}
                            className="flex-1"
                        >
                            <Camera className="size-5 stroke-[2.5]" />
                            Start
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        disabled={busy}
                        className="flex-1"
                        onClick={() =>
                            document.getElementById(fileInputId)?.click()
                        }
                    >
                        <ImageUp className="size-5 stroke-[2.5]" />
                        Scan from image
                    </Button>
                    <input
                        id={fileInputId}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) =>
                            scanImageFile(event.target.files?.[0])
                        }
                    />{' '}
                </div>
            )}
        </div>
    );
}
