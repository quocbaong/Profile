'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';

interface CyberAvatarVideoProps {
  /** Transparent WebM (VP9 alpha) video with black background already removed */
  webmSrc: string;
  /** Transparent PNG poster for instant first paint */
  posterSrc?: string;
  alt: string;
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Displays the user's real animated 3D character video with true alpha transparency
 * floating seamlessly over the rotating 3D wireframe sphere.
 * Renders the transparent poster during SSR and mounts <video> on the client so
 * browser extensions (e.g. video dubbing overlays) injecting nodes into <video>
 * cannot cause React hydration mismatches.
 */
export default function CyberAvatarVideo({
  webmSrc,
  posterSrc,
  alt,
}: CyberAvatarVideoProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isClient = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay fallback handled silently by poster image
      });
    }

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.42;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.45)));
      targetRy = nx * 9;
      targetRx = -ny * 6;
    };

    const tick = () => {
      curRx += (targetRx - curRx) * 0.06;
      curRy += (targetRy - curRy) * 0.06;
      wrap.style.transform = `perspective(1200px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [isClient]);

  return (
    <div className="cy-avatar-video-stage">
      <div className="cy-avatar3d-glow" aria-hidden="true" />
      <div ref={wrapRef} className="cy-avatar-video-wrap">
        {isClient ? (
          <video
            ref={videoRef}
            className="cy-avatar-video"
            src={webmSrc}
            poster={posterSrc}
            autoPlay
            loop
            muted
            playsInline
            aria-label={alt}
            suppressHydrationWarning
          />
        ) : posterSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="cy-avatar-video"
            src={posterSrc}
            alt={alt}
            draggable={false}
          />
        ) : null}
      </div>
    </div>
  );
}

