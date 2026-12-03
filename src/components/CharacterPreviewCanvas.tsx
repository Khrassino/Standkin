import { useEffect, useRef, useState } from 'react';
import {
  lerpAngle,
  normalizeAngle,
} from '../game/characterBody';
import { CharacterProfile } from '../game/characterProfile';
import { AppearanceDataCatalog } from '../game/dataValidator';
import { renderTopDownBody } from '../game/characterRenderer';
import { LocaleTexts } from '../i18n/texts';

interface CharacterPreviewCanvasProps {
  profile: CharacterProfile;
  appearanceCatalog: AppearanceDataCatalog;
  texts: LocaleTexts;
  reducedMotion: boolean;
  isSevero: boolean;
}

const DEFAULT_FRONT_ANGLE = Math.PI / 2;

export function CharacterPreviewCanvas({
  profile,
  appearanceCatalog,
  texts,
  reducedMotion,
  isSevero,
}: CharacterPreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheRef = useRef<HTMLCanvasElement | null>(null);

  const [followCursor, setFollowCursor] = useState(true);
  const [zoomMode, setZoomMode] = useState<0.8 | 1.0 | 1.2>(1.0);
  const [facingDeg, setFacingDeg] = useState(90);

  const profileRef = useRef(profile);
  const catalogRef = useRef(appearanceCatalog);
  const followRef = useRef(followCursor);
  const zoomRef = useRef(zoomMode);
  const reducedMotionRef = useRef(reducedMotion);

  const currentAngleRef = useRef(DEFAULT_FRONT_ANGLE);
  const targetAngleRef = useRef(DEFAULT_FRONT_ANGLE);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 440,
    h: 400,
    dpr: 1,
  });

  profileRef.current = profile;
  catalogRef.current = appearanceCatalog;
  followRef.current = followCursor;
  zoomRef.current = zoomMode;
  reducedMotionRef.current = reducedMotion;

  const rebuildBackground = (w: number, h: number, dpr: number) => {
    const offscreen = document.createElement('canvas');
    offscreen.width = Math.round(w * dpr);
    offscreen.height = Math.round(h * dpr);
    const bctx = offscreen.getContext('2d');
    if (!bctx) return;

    bctx.scale(dpr, dpr);

    // Subtle charcoal studio backdrop matching reference tone (#2A2722 center -> #111214 edges)
    const grad = bctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      20,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.68
    );
    grad.addColorStop(0, '#2E2B26');
    grad.addColorStop(0.55, '#1D1B18');
    grad.addColorStop(1, '#0F1012');
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, w, h);

    // Subtle crosshair guide lines at low opacity
    bctx.strokeStyle = 'rgba(230, 226, 216, 0.045)';
    bctx.lineWidth = 1;
    bctx.beginPath();
    bctx.moveTo(w * 0.5, 16);
    bctx.lineTo(w * 0.5, h - 16);
    bctx.moveTo(16, h * 0.5);
    bctx.lineTo(w - 16, h * 0.5);
    bctx.stroke();

    // Subtle matte grain dots
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    bctx.fillStyle = 'rgba(230, 226, 216, 0.018)';
    for (let i = 0; i < 650; i++) {
      bctx.fillRect(rand() * w, rand() * h, 1, 1);
    }

    bgCacheRef.current = offscreen;
  };

  const drawFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h, dpr } = sizeRef.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bgCacheRef.current) {
      ctx.drawImage(bgCacheRef.current, 0, 0);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const zoom =
      zoomRef.current === 0.8 ? 1.62 : zoomRef.current === 1.2 ? 2.45 : 2.02;
    renderTopDownBody(ctx, w, h, profileRef.current.body, {
      facingAngle: currentAngleRef.current,
      zoom,
      appearance: profileRef.current.appearance,
      appearanceCatalog: catalogRef.current,
    });
  };

  const ensureAnimating = () => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const diff = normalizeAngle(targetAngleRef.current - currentAngleRef.current);
      if (reducedMotionRef.current || Math.abs(diff) < 0.004) {
        currentAngleRef.current = targetAngleRef.current;
        rafRef.current = null;
        drawFrame();
        setFacingDeg(Math.round((normalizeAngle(currentAngleRef.current) * 180) / Math.PI));
        return;
      }

      currentAngleRef.current = lerpAngle(
        currentAngleRef.current,
        targetAngleRef.current,
        0.22
      );
      drawFrame();
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  // Resize observer & initial canvas setup
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(260, Math.round(rect.width));
      const h = Math.max(260, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      rebuildBackground(w, h, dpr);
      drawFrame();
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  // Redraw immediately when profile or zoom changes
  useEffect(() => {
    drawFrame();
  }, [profile, appearanceCatalog, zoomMode]);

  // Snap to front view when Follow Cursor is disabled
  useEffect(() => {
    if (!followCursor) {
      targetAngleRef.current = DEFAULT_FRONT_ANGLE;
      ensureAnimating();
    }
  }, [followCursor]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!followRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width * 0.5);
    const dy = e.clientY - (rect.top + rect.height * 0.5);
    if (dx * dx + dy * dy < 16) return;
    targetAngleRef.current = Math.atan2(dy, dx);
    ensureAnimating();
  };

  const handlePointerLeave = () => {
    if (!followRef.current) return;
    targetAngleRef.current = DEFAULT_FRONT_ANGLE;
    ensureAnimating();
  };

  const t = texts.character;

  return (
    <div className="flex flex-col">
      <div
        ref={containerRef}
        className={`relative aspect-[4/3.6] w-full overflow-hidden border bg-[#141517] ${
          isSevero ? 'border-[#C84232]/40' : 'border-white/14'
        }`}
      >
        <canvas
          ref={canvasRef}
          data-testid="character-preview-canvas"
          data-body-type={profile.body.bodyType}
          data-facing-deg={facingDeg}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="block h-full w-full cursor-crosshair touch-none"
        />

        {/* Reserved Empty Facial Portrait Frame (Future Face Feature Slot) */}
        <div
          aria-label={t.portraitFrameTitle}
          data-testid="portrait-frame-reserved"
          className="pointer-events-none absolute top-3.5 left-3.5 flex flex-col items-center border border-white/16 bg-[#090A0C]/85 p-1.5"
        >
          <div className="relative h-20 w-16 border border-white/12 bg-[#0D0E10]">
            {/* Minimal architectural corner ticks inside the empty frame */}
            <span className="absolute top-1 left-1 h-1.5 w-1.5 border-t border-l border-white/25" />
            <span className="absolute top-1 right-1 h-1.5 w-1.5 border-t border-r border-white/25" />
            <span className="absolute bottom-1 left-1 h-1.5 w-1.5 border-b border-l border-white/25" />
            <span className="absolute bottom-1 right-1 h-1.5 w-1.5 border-b border-r border-white/25" />
          </div>
          <span className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#8E9196]">
            {t.portraitFrameTitle}
          </span>
        </div>

        {/* Top-Right Subtle View Controls */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFollowCursor((prev) => !prev)}
            aria-pressed={followCursor}
            className={`border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              followCursor
                ? 'border-white/28 bg-[#090A0C]/90 text-[#F1EDE4]'
                : 'border-white/14 bg-[#090A0C]/75 text-[#8E9196] hover:text-[#E6E2D8]'
            }`}
          >
            {followCursor ? t.followCursorOn : t.frontViewOnly}
          </button>

          <div
            role="group"
            aria-label="Zoom"
            className="flex items-center border border-white/16 bg-[#090A0C]/85 divide-x divide-white/14"
          >
            {([0.8, 1.0, 1.2] as const).map((z) => {
              const active = zoomMode === z;
              return (
                <button
                  key={z}
                  type="button"
                  data-testid={`preview-zoom-${z.toFixed(1)}`}
                  aria-pressed={active}
                  onClick={() => setZoomMode(z)}
                  className={`px-2 py-1 font-mono-tabular text-[10px] tracking-[0.06em] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white/[0.14] text-[#F4F1EA]'
                      : 'text-[#8E9196] hover:text-[#E6E2D8]'
                  }`}
                >
                  {z.toFixed(1)}×
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom-Center Subtle Hint */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center">
          <span className="bg-[#090A0C]/70 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#8E9196]">
            {followCursor ? t.canvasHintRotate : t.canvasHintFront}
          </span>
        </div>
      </div>
    </div>
  );
}
