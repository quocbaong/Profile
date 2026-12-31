'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Lightweight 60fps 2D-projected holographic wireframe geodesic sphere
 * with cyan -> violet orbital rings & floating particles (Cyber A centerpiece).
 */
export default function CyberHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    // Offscreen cached halo so radial gradients are built only on resize, not every frame
    const haloCanvas = document.createElement('canvas');
    const haloCtx = haloCanvas.getContext('2d');

    const rebuildHalo = () => {
      if (!haloCtx || width < 1 || height < 1) return;
      haloCanvas.width = Math.max(1, Math.floor(width * dpr));
      haloCanvas.height = Math.max(1, Math.floor(height * dpr));
      haloCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      haloCtx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const R = Math.min(width, height) * 0.37;

      const haloL = haloCtx.createRadialGradient(cx - R * 0.35, cy, 0, cx - R * 0.35, cy, R * 1.15);
      haloL.addColorStop(0, 'rgba(0, 229, 255, 0.22)');
      haloL.addColorStop(1, 'rgba(0, 229, 255, 0)');
      haloCtx.fillStyle = haloL;
      haloCtx.beginPath();
      haloCtx.arc(cx - R * 0.35, cy, R * 1.15, 0, Math.PI * 2);
      haloCtx.fill();

      const haloR = haloCtx.createRadialGradient(cx + R * 0.35, cy, 0, cx + R * 0.35, cy, R * 1.15);
      haloR.addColorStop(0, 'rgba(168, 85, 247, 0.24)');
      haloR.addColorStop(1, 'rgba(168, 85, 247, 0)');
      haloCtx.fillStyle = haloR;
      haloCtx.beginPath();
      haloCtx.arc(cx + R * 0.35, cy, R * 1.15, 0, Math.PI * 2);
      haloCtx.fill();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildHalo();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Generate Fibonacci sphere nodes for an authentic geodesic neural mesh
    const COUNT = 54;
    const nodes: Array<{ x: number; y: number; z: number }> = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = golden * i;
      nodes.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
      });
    }

    // Precompute neighbor edges within chord threshold
    const edges: Array<[number, number]> = [];
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dz = nodes[i].z - nodes[j].z;
        if (dx * dx + dy * dy + dz * dz < 0.42) {
          edges.push([i, j]);
        }
      }
    }

    const sparks = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radius: 1.08 + (i % 5) * 0.085,
      speed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.05),
      size: 1.2 + (i % 3) * 0.7,
      cyan: i % 2 === 0,
    }));

    let inView = true;
    let introActive = document.documentElement.classList.contains('has-intro');
    let pageVisible = !document.hidden;
    let running = false;

    const start = performance.now();

    const drawFrame = (now: number) => {
      const t = reducedMotion ? 0 : (now - start) * 0.001;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const R = Math.min(width, height) * 0.37;

      // Blit pre-rendered ambient cyan/violet halo
      if (haloCanvas.width > 0 && haloCanvas.height > 0) {
        ctx.drawImage(haloCanvas, 0, 0, width, height);
      }

      // Rotate sphere smoothly
      const ry = t * 0.22;
      const rx = 0.28 + Math.sin(t * 0.35) * 0.08;
      const cosy = Math.cos(ry);
      const siny = Math.sin(ry);
      const cosx = Math.cos(rx);
      const sinx = Math.sin(rx);

      const projected = nodes.map((p) => {
        const x1 = p.x * cosy + p.z * siny;
        const z1 = -p.x * siny + p.z * cosy;
        const y2 = p.y * cosx - z1 * sinx;
        const z2 = p.y * sinx + z1 * cosx;
        const scale = 1 / (1 - z2 * 0.28);
        return {
          x: cx + x1 * R * scale,
          y: cy + y2 * R * scale,
          z: z2,
        };
      });

      // Edges blending cyan on left -> violet on right
      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const a = projected[i];
        const b = projected[j];
        const depth = ((a.z + b.z) * 0.5 + 1) * 0.5;
        const mix = ((a.x + b.x) * 0.5 - (cx - R)) / (R * 2);
        const clamped = Math.max(0, Math.min(1, mix));
        const r = Math.round(0 + (168 - 0) * clamped);
        const g = Math.round(229 + (85 - 229) * clamped);
        const bl = Math.round(255 + (247 - 255) * clamped);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${(0.1 + depth * 0.38).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Glowing nodes
      for (const p of projected) {
        const depth = (p.z + 1) * 0.5;
        const mix = Math.max(0, Math.min(1, (p.x - (cx - R)) / (R * 2)));
        const r = Math.round(0 + 168 * mix);
        const g = Math.round(229 + (85 - 229) * mix);
        const bl = Math.round(255 + (247 - 255) * mix);
        ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${(0.25 + depth * 0.72).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4 + depth * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tilted orbital rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.28, R * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(0.46);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.18, R * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Orbiting data sparks
      for (const sp of sparks) {
        const a = sp.angle + t * sp.speed;
        const px = cx + Math.cos(a) * R * sp.radius;
        const py = cy + Math.sin(a) * R * sp.radius * 0.48;
        ctx.fillStyle = sp.cyan ? 'rgba(0, 229, 255, 0.75)' : 'rgba(192, 132, 252, 0.75)';
        ctx.beginPath();
        ctx.arc(px, py, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      if (!running) return;
      drawFrame(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const syncRunning = () => {
      const shouldRun = !reducedMotion && inView && !introActive && pageVisible;
      if (shouldRun && !running) {
        running = true;
        rafId = window.requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    // Draw one initial static frame so first paint after intro exit is never blank
    drawFrame(start);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        syncRunning();
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const mo = new MutationObserver(() => {
      const nextIntro = document.documentElement.classList.contains('has-intro');
      if (nextIntro !== introActive) {
        introActive = nextIntro;
        syncRunning();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onVisibility = () => {
      pageVisible = !document.hidden;
      syncRunning();
    };
    document.addEventListener('visibilitychange', onVisibility);

    syncRunning();

    return () => {
      running = false;
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="cy-sphere-canvas" aria-hidden="true" />;
}

