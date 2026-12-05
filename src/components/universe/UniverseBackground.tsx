import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number; // 0.25 (far) -> 1.0 (near)
  color: string;
  glowColor: string;
  phase: number;
  pulseSpeed: number;
  isStarNode: boolean;
}

const COSMIC_COLORS = [
  { color: 'rgba(96, 165, 250, 0.9)', glow: 'rgba(59, 130, 246, 0.45)' },   // Electric Blue
  { color: 'rgba(34, 211, 238, 0.9)', glow: 'rgba(34, 211, 238, 0.42)' },   // Luminous Cyan
  { color: 'rgba(139, 92, 246, 0.9)', glow: 'rgba(124, 58, 237, 0.45)' },   // Galactic Purple / Violet
  { color: 'rgba(232, 121, 249, 0.85)', glow: 'rgba(217, 70, 239, 0.4)' },  // Magenta
  { color: 'rgba(226, 232, 240, 0.85)', glow: 'rgba(148, 163, 184, 0.35)' }, // Starlight
];

export const UniverseBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nebulaLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const initParticles = (): Particle[] => {
      const isCompact = width < 768;
      const count = isCompact ? 55 : 95;
      const list: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const depthRoll = Math.random();
        const depth = depthRoll < 0.45 ? 0.3 : depthRoll < 0.8 ? 0.62 : 1.0;
        const palette = COSMIC_COLORS[i % COSMIC_COLORS.length];
        const isStarNode = i % 5 === 0;
        list.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.18 * depth,
          vy: (Math.random() - 0.5) * 0.14 * depth - 0.03,
          radius: isStarNode ? 1.8 + depth * 1.4 : 0.7 + depth * 1.0,
          depth,
          color: palette.color,
          glowColor: palette.glow,
          phase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.0008 + Math.random() * 0.0014,
          isStarNode,
        });
      }
      return list;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    let particles = initParticles();

    const handleResize = () => {
      resize();
      particles = initParticles();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      pointer.targetX = (e.clientX / width - 0.5) * 2;
      pointer.targetY = (e.clientY / height - 0.5) * 2;
    };

    const handleMotionChange = () => {
      reducedMotion = motionQuery.matches;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);

    let rafId = 0;

    const renderFrame = (time: number) => {
      if (!document.hidden) {
        // Smoothly interpolate pointer parallax
        pointer.x += (pointer.targetX - pointer.x) * 0.04;
        pointer.y += (pointer.targetY - pointer.y) * 0.04;

        if (nebulaLayerRef.current && !reducedMotion) {
          const nx = pointer.x * -14;
          const ny = pointer.y * -10;
          nebulaLayerRef.current.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
        }

        ctx.clearRect(0, 0, width, height);

        const nearParticles: { px: number; py: number; color: string }[] = [];

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -20) p.x = width + 20;
            if (p.x > width + 20) p.x = -20;
            if (p.y < -20) p.y = height + 20;
            if (p.y > height + 20) p.y = -20;
          }

          const parallaxX = reducedMotion ? 0 : pointer.x * 26 * p.depth;
          const parallaxY = reducedMotion ? 0 : pointer.y * 18 * p.depth;
          const px = p.x + parallaxX;
          const py = p.y + parallaxY;

          const pulse = reducedMotion ? 0.75 : 0.55 + 0.45 * Math.sin(time * p.pulseSpeed + p.phase);

          if (p.isStarNode) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, p.radius * 5.5);
            grad.addColorStop(0, p.glowColor);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.globalAlpha = 0.45 * pulse;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, p.radius * 5.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.globalAlpha = (0.35 + 0.6 * p.depth) * pulse;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fill();

          if (p.depth >= 0.6) {
            nearParticles.push({ px, py, color: p.color });
          }
        }

        // Subtle constellation links between near-layer particles
        ctx.lineWidth = 0.7;
        const maxDist = 125;
        for (let i = 0; i < nearParticles.length; i++) {
          for (let j = i + 1; j < nearParticles.length; j++) {
            const dx = nearParticles[i].px - nearParticles[j].px;
            const dy = nearParticles[i].py - nearParticles[j].py;
            const distSq = dx * dx + dy * dy;
            if (distSq < maxDist * maxDist) {
              const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.16;
              ctx.globalAlpha = alpha;
              ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#a78bfa';
              ctx.beginPath();
              ctx.moveTo(nearParticles[i].px, nearParticles[i].py);
              ctx.lineTo(nearParticles[j].px, nearParticles[j].py);
              ctx.stroke();
            }
          }
        }

        ctx.globalAlpha = 1;
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      renderFrame(0);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040713]"
    >
      {/* Deep Space Atmospheric Base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(15, 23, 66, 0.75) 0%, rgba(4, 7, 19, 0.96) 65%)',
        }}
      />

      {/* Multi-layered Color Nebulas (Electric Blue, Cyan, Galactic Purple, Violet, Magenta) */}
      <div ref={nebulaLayerRef} className="absolute -inset-12 will-change-transform">
        <div
          className="nebula-drift-a absolute -left-24 -top-20 h-[540px] w-[540px] rounded-full blur-[120px]"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.24) 0%, rgba(34, 211, 238, 0.12) 45%, transparent 72%)',
          }}
        />
        <div
          className="nebula-drift-b absolute right-[-8%] top-[12%] h-[620px] w-[620px] rounded-full blur-[135px]"
          style={{
            background:
              'radial-gradient(circle, rgba(124, 58, 237, 0.26) 0%, rgba(139, 92, 246, 0.14) 48%, transparent 74%)',
          }}
        />
        <div
          className="nebula-drift-a absolute bottom-[-14%] left-[24%] h-[560px] w-[560px] rounded-full blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(217, 70, 239, 0.19) 0%, rgba(139, 92, 246, 0.12) 46%, transparent 72%)',
          }}
        />
        <div
          className="nebula-drift-b absolute bottom-[18%] right-[18%] h-[420px] w-[420px] rounded-full blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(14, 165, 233, 0.18) 0%, rgba(59, 130, 246, 0.08) 52%, transparent 74%)',
          }}
        />
      </div>

      {/* 3D Depth Starfield & Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Subtle Vignette for Text Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(3, 5, 14, 0.58) 100%)',
        }}
      />
    </div>
  );
};
