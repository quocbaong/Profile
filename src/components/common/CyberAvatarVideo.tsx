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
    const video = videoRef.current;
    if (!wrap) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let inView = true;
    let introActive = document.documentElement.classList.contains('has-intro');
    let pageVisible = !document.hidden;

    const syncVideoPlayback = () => {
      if (!video) return;
      if (inView && !introActive && pageVisible) {
        video.play().catch(() => {
          // Autoplay fallback handled silently by poster image
        });
      } else {
        video.pause();
      }
    };

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let rafId = 0;

    const tick = () => {
      curRx += (targetRx - curRx) * 0.08;
      curRy += (targetRy - curRy) * 0.08;
      wrap.style.transform = `perspective(1200px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
      if (Math.abs(targetRx - curRx) > 0.02 || Math.abs(targetRy - curRy) > 0.02) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (!inView || introActive || !pageVisible) return;
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.42;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.45)));
      targetRy = nx * 9;
      targetRx = -ny * 6;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        syncVideoPlayback();
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    const mo = new MutationObserver(() => {
      const nextIntro = document.documentElement.classList.contains('has-intro');
      if (nextIntro !== introActive) {
        introActive = nextIntro;
        syncVideoPlayback();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onVisibility = () => {
      pageVisible = !document.hidden;
      syncVideoPlayback();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', handleMove, { passive: true });
    syncVideoPlayback();

    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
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
            autoPlay={false}
            loop
            muted
            playsInline
            preload="metadata"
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

