import { useEffect, useRef } from 'react';

interface AtmosphereCanvasProps {
  particlesEnabled: boolean;
  filmGrain: boolean;
  reducedMotion: boolean;
}

interface AshMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

const POOL_SIZE = 32;
const TARGET_FRAME_MS = 1000 / 24;

export function AtmosphereCanvas({
  particlesEnabled,
  filmGrain,
  reducedMotion,
}: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesEnabledRef = useRef(particlesEnabled);
  const reducedMotionRef = useRef(reducedMotion);
  const pointerRef = useRef({ x: 0.65, y: 0.48 });

  particlesEnabledRef.current = particlesEnabled;
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d');

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let lastDrawTime = 0;

    const pool: AshMote[] = Array.from({ length: POOL_SIZE }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: -0.008 - (i % 5) * 0.003,
      vy: 0.006 + (i % 7) * 0.0025,
      radius: 0.9 + (i % 3) * 0.55,
      alpha: 0.08 + (i % 4) * 0.045,
      phase: i * 0.7,
    }));

    const renderStaticBackdrop = () => {
      if (!bgCtx || width <= 0 || height <= 0) return;
      bgCanvas.width = width;
      bgCanvas.height = height;

      const baseGrad = bgCtx.createLinearGradient(0, 0, width, height);
      baseGrad.addColorStop(0, '#070809');
      baseGrad.addColorStop(0.55, '#0b0d0e');
      baseGrad.addColorStop(1, '#060708');
      bgCtx.fillStyle = baseGrad;
      bgCtx.fillRect(0, 0, width, height);

      bgCtx.strokeStyle = 'rgba(230, 226, 216, 0.024)';
      bgCtx.lineWidth = 1;
      const step = Math.max(72, Math.floor(width / 16));
      for (let x = step; x < width; x += step) {
        bgCtx.beginPath();
        bgCtx.moveTo(x + 0.5, 0);
        bgCtx.lineTo(x + 0.5, height);
        bgCtx.stroke();
      }

      if (filmGrain) {
        bgCtx.fillStyle = 'rgba(230, 226, 216, 0.022)';
        // Deterministic sparse grain baked once onto static backdrop (zero per-frame cost)
        let seed = 1337;
        const grainCount = Math.min(2600, Math.floor((width * height) / 480));
        for (let i = 0; i < grainCount; i++) {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const gx = seed % width;
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const gy = seed % height;
          bgCtx.fillRect(gx, gy, 1, 1);
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;
      renderStaticBackdrop();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.x = (e.clientX - rect.left) / rect.width;
      pointerRef.current.y = (e.clientY - rect.top) / rect.height;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const drawFrame = (now: number) => {
      if (!reducedMotionRef.current) {
        rafId = window.requestAnimationFrame(drawFrame);
      }

      if (document.hidden) return;
      if (lastDrawTime > 0 && now - lastDrawTime < TARGET_FRAME_MS && !reducedMotionRef.current) {
        return;
      }
      lastDrawTime = now;

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      if (bgCanvas.width > 0 && bgCanvas.height > 0) {
        ctx.drawImage(bgCanvas, 0, 0);
      } else {
        ctx.fillStyle = '#070809';
        ctx.fillRect(0, 0, width, height);
      }

      const lightX = pointerRef.current.x * width;
      const lightY = pointerRef.current.y * height;
      const lightRadius = Math.max(width, height) * 0.45;
      const radial = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, lightRadius);
      radial.addColorStop(0, 'rgba(176, 164, 142, 0.05)');
      radial.addColorStop(0.5, 'rgba(92, 86, 76, 0.018)');
      radial.addColorStop(1, 'rgba(7, 8, 9, 0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      if (particlesEnabledRef.current) {
        const animate = !reducedMotionRef.current;
        for (let i = 0; i < POOL_SIZE; i++) {
          const p = pool[i];
          if (animate) {
            p.phase += dt * 0.85;
            p.x += (p.vx + Math.sin(p.phase) * 0.004) * dt;
            p.y += p.vy * dt;
            if (p.x < -0.02) p.x = 1.02;
            if (p.x > 1.02) p.x = -0.02;
            if (p.y > 1.02) p.y = -0.02;
          }

          const px = p.x * width;
          const py = p.y * height;
          const distFactor = Math.max(
            0.25,
            1 - Math.hypot(px - lightX, py - lightY) / (lightRadius * 1.1)
          );
          const alpha = p.alpha * (0.65 + distFactor * 0.75);

          ctx.fillStyle = `rgba(218, 210, 195, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [particlesEnabled, filmGrain, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="atmosphere-canvas"
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none"
    />
  );
}
