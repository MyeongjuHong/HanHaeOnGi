"use client";

import { useEffect, useRef } from "react";

type Mode = "snow" | "sparkle" | "petals";

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  alpha: number;
  rot: number;
  vr: number;
};

const CONFIG: Record<
  Mode,
  { density: number; colors: string[]; minR: number; maxR: number }
> = {
  // density: 화면 10만 px² 당 입자 수
  snow: { density: 9, colors: ["255,255,255"], minR: 0.8, maxR: 3.2 },
  sparkle: { density: 5, colors: ["255,228,160", "255,255,255"], minR: 0.6, maxR: 2.2 },
  petals: { density: 2.2, colors: ["214,140,130", "232,178,160", "196,120,108"], minR: 4, maxR: 7 },
};

/**
 * 배경 파티클 (눈/반짝임/꽃잎).
 * - requestAnimationFrame + canvas 하나로 가볍게
 * - 탭이 숨겨지면 멈춤, prefers-reduced-motion 이면 정지 화면만
 */
export function ParticleField({ mode }: { mode: Mode }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cfg = CONFIG[mode];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let last = performance.now();

    const spawn = (anywhere: boolean): Particle => {
      const r = cfg.minR + Math.random() ** 2 * (cfg.maxR - cfg.minR);
      const depth = r / cfg.maxR; // 큰 입자일수록 가깝고 빠르게
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r,
        vx: (Math.random() - 0.5) * 0.3,
        vy: mode === "sparkle" ? 0 : 0.25 + depth * 0.9,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
        alpha: mode === "snow" ? 0.35 + depth * 0.6 : 0.5 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.02,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(((w * h) / 100_000) * cfg.density);
      particles = Array.from({ length: target }, () => spawn(true));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const color = cfg.colors[Math.floor(p.phase * 10) % cfg.colors.length];
        if (mode === "sparkle") {
          const a = p.alpha * (0.35 + 0.65 * Math.abs(Math.sin(t / 1000 * p.speed + p.phase)));
          ctx.fillStyle = `rgba(${color},${a})`;
          ctx.beginPath();
          // 4방향 반짝임
          const s = p.r * 2.2;
          ctx.moveTo(p.x, p.y - s);
          ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
          ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
          ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
          ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s);
          ctx.fill();
        } else if (mode === "petals") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = `rgba(${color},${p.alpha * 0.7})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${color},${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (t: number) => {
      const dt = Math.min((t - last) / 16.67, 3);
      last = t;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.01 * p.speed * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.35) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y - p.r > h || p.x < -20 || p.x > w + 20) particles[i] = spawn(false);
      }
      draw(t);
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    draw(performance.now());
    if (!reduce) raf = requestAnimationFrame(tick);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [mode]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
