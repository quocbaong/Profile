'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Globe,
  Code2,
  Layout,
  Terminal,
  Star,
  User,
} from 'lucide-react';
import { ProfileInfo, Project, Service, TechItem } from '@/types';
import './IntroOverlay.css';

interface IntroOverlayProps {
  profile?: ProfileInfo | null;
  projects?: Project[];
  services?: Service[];
  skills?: TechItem[];
}

interface RefCard {
  id: string;
  label: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  style: React.CSSProperties;
  hideMobile?: boolean;
}

const SKIP_HASHES = new Set(['#about', '#service', '#portfolio', '#contact']);

function shouldShowIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.search.includes('skip=1')) return false;
  if (SKIP_HASHES.has(window.location.hash)) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

function getWordmarkWords(fullName?: string): { silverWords: string[]; roseWord: string } {
  const words = (fullName || 'Nguyễn Quốc Bảo').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return {
      silverWords: words.slice(0, -1),
      roseWord: words[words.length - 1],
    };
  }
  return {
    silverWords: [],
    roseWord: words[0] || 'Bảo',
  };
}

export default function IntroOverlay({
  profile,
  services = [],
}: IntroOverlayProps) {
  const [visible, setVisible] = useState<boolean>(true);
  const closingRef = useRef<boolean>(false);
  const introRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const displayName = profile?.name || 'Nguyễn Quốc Bảo';
  const wordmark = useMemo(() => getWordmarkWords(displayName), [displayName]);
  const tagline = useMemo(() => {
    return profile?.title || 'Software Engineer';
  }, [profile?.title]);

  // Exact 6 frosted glass service cards matching ductam24vn.site positions & tilts
  const refCards = useMemo<RefCard[]>(() => {
    const defaults = [
      {
        title: 'Web Development',
        desc: 'Modern, responsive web apps built with Next.js & React.',
        icon: <Star size={13} strokeWidth={2.2} />,
      },
      {
        title: 'Full Stack Apps',
        desc: 'End-to-end architecture with clean APIs and databases.',
        icon: <Globe size={13} strokeWidth={2.2} />,
      },
      {
        title: 'Backend & APIs',
        desc: 'Scalable microservices, auth & high-performance servers.',
        icon: <Terminal size={13} strokeWidth={2.2} />,
      },
      {
        title: 'UI / UX Design',
        desc: 'Minimalist interfaces focused on clarity and motion.',
        icon: <Layout size={13} strokeWidth={2.2} />,
      },
      {
        title: 'Landing Page',
        desc: 'Fast, polished pages crafted for clear conversion.',
        icon: <Code2 size={13} strokeWidth={2.2} />,
      },
      {
        title: 'Software Consulting',
        desc: 'System design, code review & performance tuning.',
        icon: <User size={13} strokeWidth={2.2} />,
      },
    ];

    const slots: Array<{ style: React.CSSProperties; hideMobile?: boolean }> = [
      {
        // Web Development (top-left)
        style: {
          '--x': '-34vw', '--y': '-29vh', '--z': '40px',
          '--rx': '6deg', '--ry': '14deg', '--rz': '4deg',
          '--k': '0.45', '--e': '0.30s', '--dur': '10s', '--dl': '-2s',
        } as React.CSSProperties,
      },
      {
        // Backend & APIs (fills dead center-left)
        style: {
          '--x': '-4vw', '--y': '1vh', '--z': '60px',
          '--rx': '4deg', '--ry': '8deg', '--rz': '-2deg',
          '--k': '0.5', '--e': '0.54s', '--dur': '11.2s', '--dl': '-4.5s',
        } as React.CSSProperties,
        hideMobile: true,
      },
      {
        // Mobile App Development (top-center-right)
        style: {
          '--x': '6vw', '--y': '-28vh', '--z': '-30px',
          '--rx': '6deg', '--ry': '4deg', '--rz': '-1deg',
          '--k': '0.32', '--e': '0.78s', '--dur': '12.4s', '--dl': '-1.8s',
        } as React.CSSProperties,
        hideMobile: true,
      },
      {
        // Database & Architecture (mid-right)
        style: {
          '--x': '27vw', '--y': '-10vh', '--z': '35px',
          '--rx': '2deg', '--ry': '-10deg', '--rz': '-2deg',
          '--k': '0.44', '--e': '1.02s', '--dur': '10.6s', '--dl': '-6s',
        } as React.CSSProperties,
      },
      {
        // Landing Page (lower-right)
        style: {
          '--x': '35vw', '--y': '12vh', '--z': '10px',
          '--rx': '-4deg', '--ry': '-12deg', '--rz': '3deg',
          '--k': '0.38', '--e': '1.26s', '--dur': '11.8s', '--dl': '-3.4s',
        } as React.CSSProperties,
        hideMobile: true,
      },
      {
        // Software Consulting (fills lower-center!)
        style: {
          '--x': '8vw', '--y': '26vh', '--z': '-15px',
          '--rx': '-6deg', '--ry': '-8deg', '--rz': '1deg',
          '--k': '0.34', '--e': '1.50s', '--dur': '12.8s', '--dl': '-7.2s',
        } as React.CSSProperties,
        hideMobile: true,
      },
    ];

    return slots.map((slot, idx) => {
      const apiService = services[idx];
      const def = defaults[idx];
      return {
        id: `ref-card-${idx}`,
        label: 'Service',
        title: apiService?.title || def.title,
        desc: apiService?.desc || def.desc,
        icon: def.icon,
        style: slot.style,
        hideMobile: slot.hideMobile,
      };
    });
  }, [services]);

  // 6 frosted glass tiles with official colored tech-stack logos & smooth staggered entrance
  const refTiles = useMemo(
    () => [
      {
        // Java logo tile — crisp white frosted glass so red/orange flame + blue cup POP sharply!
        id: 'rt-java',
        cls: 'qb-ref-tile qb-ref-tile--java',
        style: {
          '--x': '-40vw', '--y': '-10vh', '--z': '25px',
          '--rx': '4deg', '--ry': '16deg', '--rz': '-6deg',
          '--k': '0.42', '--e': '0.42s', '--dur': '11s', '--dl': '-2.2s',
        } as React.CSSProperties,
        content: (
          <svg width="70%" height="70%" viewBox="0 0 128 128">
            <path fill="#ea2d2e" d="M76.5 2s13.2 12.6-12.5 32.8c-20.4 16.2-4.6 25.4 0 36-12-10.8-20.7-20.4-14.8-29.2 8.7-13.1 32.6-19.4 27.3-39.6z" />
            <path fill="#f89820" d="M69.6 62.6c6 6.9-1.6 13.1-1.6 13.1s15.2-7.9 8.2-17.7c-6.5-9.1-11.5-13.7 15.6-29.4 0 0-42.6 10.6-22.2 34z" />
            <path fill="#0074bd" d="M47.6 98.1s-4.7 2.8 3.4 3.7c9.8 1.1 14.8 1 25.6-1.1 0 0 2.8 1.8 6.8 3.3-24.2 10.4-54.8-.6-35.8-5.9zM44.7 84.6s-5.3 3.9 2.8 4.8c10.5 1.1 18.8 1.2 33.1-1.6 0 0 2 2 5.1 3.1-29.3 8.6-61.9.7-41-6.3z" />
            <path fill="#0074bd" d="M102.1 108.2s3.5 2.9-3.9 5.1c-14 4.2-58.3 5.5-70.6.2-4.4-1.9 3.9-4.6 6.5-5.1 2.7-.6 4.2-.5 4.2-.5-4.9-3.4-31.6 6.8-13.6 9.7 49.3 8 89.8-3.6 77.4-9.4zM49.9 70.6s-22.5 5.3-8 7.3c6.1.8 18.3.6 29.7-.3 9.3-.8 18.6-2.4 18.6-2.4s-3.3 1.4-5.7 3c-22.9 6-67.1 3.2-54.4-2.9 10.7-5.2 19.8-4.7 19.8-4.7z" />
            <path fill="#0074bd" d="M90.1 93.1c23.3-12.1 12.5-23.7 5-22.2-1.8.4-2.7.7-2.7.7s.7-1.1 2-1.6c15.1-5.3 26.8 15.7-4.9 24.1 0 0 .4-.3.6-1z" />
            <path fill="#0074bd" d="M52.2 126.9c22.4 1.4 56.8-.8 57.6-11.4 0 0-1.6 4-18.5 7.2-19.1 3.6-42.6 3.2-56.5.9 0 0 2.9 2.4 17.4 3.3z" />
          </svg>
        ),
      },
      {
        // Spring Boot logo tile (mid-left, filling gap smoothly)
        id: 'rt-spring',
        cls: 'qb-ref-tile qb-ref-tile--dark',
        hideMobile: true,
        style: {
          '--x': '-21vw', '--y': '-6vh', '--z': '-35px',
          '--rx': '6deg', '--ry': '10deg', '--rz': '-10deg',
          '--k': '0.28', '--e': '0.66s', '--dur': '12.5s', '--dl': '-5.5s',
        } as React.CSSProperties,
        content: (
          <svg width="58%" height="58%" viewBox="0 0 128 128">
            <path
              fill="#6db33f"
              d="M92.3 10.6L35.7 10.6c-3.7 0-7.1 2-8.9 5.2L-1.5 64c-1.8 3.2-1.8 7.1 0 10.3l28.3 48.2c1.8 3.2 5.2 5.2 8.9 5.2h56.6c3.7 0 7.1-2 8.9-5.2l28.3-48.2c1.8-3.2 1.8-7.1 0-10.3l-28.3-48.2c-1.8-3.2-5.2-5.2-8.9-5.2z"
              transform="translate(10 6) scale(0.84)"
            />
            <rect x="59.5" y="34" width="9" height="30" rx="4.5" fill="#ffffff" />
            <path
              fill="none"
              stroke="#ffffff"
              strokeWidth="8.5"
              strokeLinecap="round"
              d="M46 47a23 23 0 1 0 36 0"
            />
          </svg>
        ),
      },
      {
        // Python — official crisp blue & yellow logo
        id: 'rt-python',
        cls: 'qb-ref-tile qb-ref-tile--dark',
        style: {
          '--x': '-11vw', '--y': '-35vh', '--z': '-10px',
          '--rx': '8deg', '--ry': '6deg', '--rz': '-8deg',
          '--k': '0.36', '--e': '0.90s', '--dur': '10.4s', '--dl': '-1.4s',
        } as React.CSSProperties,
        content: (
          <svg width="62%" height="62%" viewBox="0 0 128 128">
            <path
              fill="#3776ab"
              d="M63.4 2.2c-26.2 0-24.6 11.4-24.6 11.4v11.8h25.1v3.5H28.8S12 27 12 53.5s14.7 25.6 14.7 25.6h8.8V66.8s-.5-14.7 14.4-14.7h24.8s13.9.2 13.9-13.4V16.1s2.1-13.9-25.2-13.9zm-13.8 8c2.5 0 4.5 2 4.5 4.5s-2 4.5-4.5 4.5-4.5-2-4.5-4.5 2-4.5 4.5-4.5z"
            />
            <path
              fill="#ffd43b"
              d="M64.6 125.8c26.2 0 24.6-11.4 24.6-11.4v-11.8H64.1v-3.5h35.1s16.8 1.9 16.8-24.6-14.7-25.6-14.7-25.6h-8.8v12.3s.5 14.7-14.4 14.7H53.3s-13.9-.2-13.9 13.4v22.6s-2.1 13.9 25.2 13.9zm13.8-8c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5z"
            />
          </svg>
        ),
      },
      {
        // React logo tile (center-right filling middle gap!)
        id: 'rt-react',
        cls: 'qb-ref-tile qb-ref-tile--dark',
        hideMobile: true,
        style: {
          '--x': '12vw', '--y': '6vh', '--z': '45px',
          '--rx': '-4deg', '--ry': '-10deg', '--rz': '-10deg',
          '--k': '0.46', '--e': '1.14s', '--dur': '11.6s', '--dl': '-4.1s',
        } as React.CSSProperties,
        content: (
          <svg width="62%" height="62%" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="11" fill="#61dafb" />
            <g fill="none" stroke="#61dafb" strokeWidth="6.2">
              <ellipse cx="64" cy="64" rx="52" ry="20" />
              <ellipse cx="64" cy="64" rx="52" ry="20" transform="rotate(60 64 64)" />
              <ellipse cx="64" cy="64" rx="52" ry="20" transform="rotate(120 64 64)" />
            </g>
          </svg>
        ),
      },
      {
        // Git — official crisp orange-red diamond mark
        id: 'rt-git',
        cls: 'qb-ref-tile qb-ref-tile--dark',
        hideMobile: true,
        style: {
          '--x': '30vw', '--y': '-33vh', '--z': '-20px',
          '--rx': '6deg', '--ry': '-12deg', '--rz': '6deg',
          '--k': '0.38', '--e': '1.38s', '--dur': '10.8s', '--dl': '-3.1s',
        } as React.CSSProperties,
        content: (
          <svg width="62%" height="62%" viewBox="0 0 128 128">
            <path
              fill="#f05032"
              d="M124.7 58.3L69.7 3.3c-3.2-3.2-8.3-3.2-11.5 0L46.8 14.7l14.5 14.5c3.4-1.1 7.2-.4 9.9 2.3 2.7 2.7 3.4 6.6 2.2 10l14 14c3.4-1.2 7.3-.4 10 2.3 3.8 3.8 3.8 9.9 0 13.7-3.8 3.8-9.9 3.8-13.7 0-2.8-2.8-3.5-7-2-10.5l-13-13v34.3c.9.5 1.8 1.1 2.5 1.8 3.8 3.8 3.8 9.9 0 13.7-3.8 3.8-9.9 3.8-13.7 0-3.8-3.8-3.8-9.9 0-13.7.9-.9 2-1.6 3.1-2.1V47.6c-1.1-.5-2.2-1.1-3.1-2.1-2.8-2.8-3.5-7-2-10.6L41 20.4 3.3 58.1c-3.2 3.2-3.2 8.3 0 11.5l55 55c3.2 3.2 8.3 3.2 11.5 0l54.9-54.8c3.2-3.2 3.2-8.4 0-11.5z"
            />
          </svg>
        ),
      },
      {
        // Docker logo tile (official Docker blue)
        id: 'rt-docker',
        cls: 'qb-ref-tile qb-ref-tile--dark',
        hideMobile: true,
        style: {
          '--x': '41vw', '--y': '-16vh', '--z': '15px',
          '--rx': '4deg', '--ry': '-14deg', '--rz': '4deg',
          '--k': '0.4', '--e': '1.62s', '--dur': '12.2s', '--dl': '-6.2s',
        } as React.CSSProperties,
        content: (
          <svg width="62%" height="62%" viewBox="0 0 128 128" fill="#2496ed">
            <rect x="18" y="54" width="14" height="12" rx="1.5" />
            <rect x="35" y="54" width="14" height="12" rx="1.5" />
            <rect x="52" y="54" width="14" height="12" rx="1.5" />
            <rect x="69" y="54" width="14" height="12" rx="1.5" />
            <rect x="35" y="39" width="14" height="12" rx="1.5" />
            <rect x="52" y="39" width="14" height="12" rx="1.5" />
            <rect x="69" y="39" width="14" height="12" rx="1.5" />
            <rect x="52" y="24" width="14" height="12" rx="1.5" />
            <path d="M122 61.5c-2.6-1.8-8.6-2.4-13.2-1.5-.6-4.4-3-8.2-7.5-11.6l-2.6-1.9-1.8 2.7c-2.4 3.6-3.1 9.6-.5 14.3-1.2.7-3.5 1.6-6.6 1.6H6.2c-.8 5.4-.4 16.5 6.8 26.2 5.6 7.4 14 11.2 25.1 11.2 23.9 0 41.5-11 49.8-30.9 3.3.1 10.3.1 13.9-6.9.2-.4 1-2 1.3-2.6l.9-1.7-2-1z" />
          </svg>
        ),
      },
    ],
    []
  );

  const cleanupClasses = useCallback(() => {
    const root = document.documentElement;
    root.classList.remove('has-intro', 'in-pre-go', 'in-pre-out', 'in-go', 'in-leave');
    root.style.overflow = '';
  }, []);

  const closeIntro = useCallback(
    (px?: number, py?: number) => {
      if (closingRef.current) return;
      closingRef.current = true;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];

      const introEl = introRef.current;
      const root = document.documentElement;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const x = typeof px === 'number' ? px : W * 0.5;
      const y = typeof py === 'number' ? py : H - 46;

      // Exact organic 72-point liquid polygon cutout
      const poly = (cx0: number, cy0: number, r: number, t0: number) => {
        const N = 72;
        const pts: string[] = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2;
          const n =
            Math.sin(a * 3 + t0 * 2.1) * 0.085 +
            Math.sin(a * 5 - t0 * 3.1 + 1.3) * 0.055 +
            Math.sin(a * 9 + t0 * 4.3 + 0.7) * 0.03;
          const rr = r * (1 + n);
          pts.push(`${(cx0 + Math.cos(a) * rr).toFixed(1)}px ${(cy0 + Math.sin(a) * rr).toFixed(1)}px`);
        }
        return `polygon(evenodd,0 0,${W}px 0,${W}px ${H}px,0 ${H}px,0 0,${pts.join(',')},${pts[0]},0 0)`;
      };

      const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

      // Pull every 3D card & logo tile inward one by one (staggered by distance from click point)
      if (worldRef.current) {
        const items = Array.from(worldRef.current.querySelectorAll<HTMLElement>('.qb-float-wrap')).map((c) => {
          const b = c.getBoundingClientRect();
          const cx = b.left + b.width / 2;
          const cy = b.top + b.height / 2;
          const dist = Math.hypot(cx - x, cy - y);
          return { c, b, cx, cy, dist };
        });

        // Furthest cards glide inward first, closest last -> silky cascading vortex
        items.sort((a, b) => b.dist - a.dist);
        items.forEach(({ c, cx, cy }, idx) => {
          const cm = c.querySelector<HTMLElement>('.qb-cm');
          if (cm) {
            cm.style.setProperty('--tx', `${((W / 2 - cx) * 0.55).toFixed(1)}px`);
            cm.style.setProperty('--ty', `${((H * 0.45 - cy) * 0.55).toFixed(1)}px`);
            cm.style.setProperty('--out-d', `${(idx * 0.055).toFixed(3)}s`);
          }
        });
      }

      root.classList.add('in-leave');

      // Open single crisp liquid wave portal right as the staggered pull-in glides home
      const D = 950;
      const tStart = window.setTimeout(() => {
        root.classList.remove('has-intro');
        root.style.overflow = 'hidden';
        if (introEl) introEl.style.display = 'block';

        const t0 = performance.now();
        const frame = (now: number) => {
          const el = now - t0;
          const p = Math.min(1, el / D);
          const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.2;

          if (introEl) introEl.style.clipPath = poly(x, y, R * ease(p), el / 1000);

          if (p < 1) {
            window.requestAnimationFrame(frame);
          } else {
            cleanupClasses();
            setVisible(false);
          }
        };
        window.requestAnimationFrame(frame);
      }, 920);

      timersRef.current.push(tStart);
    },
    [cleanupClasses]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (!shouldShowIntro()) {
      root.classList.add('no-intro');
      cleanupClasses();
      const hideId = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(hideId);
    }

    root.classList.remove('no-intro');
    root.classList.add('has-intro', 'in-pre-go');

    const tPreOut = window.setTimeout(() => {
      root.classList.add('in-pre-out');
    }, 3100);

    const tGo = window.setTimeout(() => {
      root.classList.add('in-go');
    }, 3550);

    timersRef.current.push(tPreOut, tGo);

    // Smooth GPU mouse parallax on the 3D scene
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      targetX = ((e.clientX / window.innerWidth) - 0.5) * 44;
      targetY = ((e.clientY / window.innerHeight) - 0.5) * 32;
    };

    // Real-time WebGL GLSL fluid iridescent silk shader (organic flowing liquid waves, zero rocking)
    const canvas = canvasRef.current;
    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uMouse: WebGLUniformLocation | null = null;

    if (canvas) {
      gl = (canvas.getContext('webgl', { alpha: false, antialias: true }) ||
        canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    }

    const vertSrc = `
      attribute vec2 aPos;
      void main() {
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    // Domain-warped FBM liquid silk with sapphire, periwinkle, violet & rose-gold specular crests
    const fragSrc = `
      precision highp float;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uMouse;

      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

      float snoise(vec3 v) {
        const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute(permute(permute(
                  i.z + vec4(0.0, i1.z, i2.z, 1.0))
                + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                + i.x + vec4(0.0, i1.x, i2.x, 1.0));
        float n_ = 0.142857142857;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0) * 2.0 + 1.0;
        vec4 s1 = floor(b1) * 2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
      }

      float height(vec2 p, float t) {
        vec2 m = (uMouse - 0.5) * 0.14;
        float w1 = snoise(vec3(p * 0.92 + vec2(t * 0.11, -t * 0.06) + m, t * 0.12));
        float w2 = snoise(vec3(p * 1.45 + vec2(-t * 0.09, t * 0.08) + w1 * 0.55, t * 0.15 + 4.2));
        float w3 = sin(p.y * 2.9 + p.x * 0.9 + w2 * 2.3 + t * 0.35) * 0.24;
        return w1 * 0.5 + w2 * 0.38 + w3;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / uRes.xy;
        vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
        float t = uTime;

        float h = height(p, t);
        float e = 0.015;
        float hx = height(p + vec2(e, 0.0), t);
        float hy = height(p + vec2(0.0, e), t);
        vec3 n = normalize(vec3((h - hx) * 4.2, (h - hy) * 4.2, 0.22));

        // Airy slate-blue / icy-silver / soft violet palette matching ductam24vn.site
        vec3 deepIndigo = vec3(0.20, 0.25, 0.40);
        vec3 royalBlue  = vec3(0.34, 0.46, 0.72);
        vec3 violet     = vec3(0.50, 0.44, 0.68);
        vec3 cyanIce    = vec3(0.76, 0.86, 0.98);
        vec3 roseGold   = vec3(0.92, 0.76, 0.82);

        float gradX = smoothstep(-0.8, 0.8, p.x + h * 0.35);
        vec3 col = mix(deepIndigo, royalBlue, smoothstep(-0.55, 0.65, h));
        col = mix(col, violet, gradX * smoothstep(-0.2, 0.75, h + 0.15) * 0.85);

        // Two opposing soft studio lights to sculpt liquid silk crests
        vec3 l1 = normalize(vec3(-0.65, 0.72, 0.68));
        vec3 l2 = normalize(vec3(0.75, -0.35, 0.62));
        vec3 v  = vec3(0.0, 0.0, 1.0);

        float diff1 = max(dot(n, l1), 0.0);
        float spec1 = pow(max(dot(reflect(-l1, n), v), 0.0), 22.0);
        float spec2 = pow(max(dot(reflect(-l2, n), v), 0.0), 18.0);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.8);

        col += cyanIce * spec1 * 0.55;
        col += roseGold * spec2 * 0.62;
        col += mix(cyanIce, roseGold, gradX) * fresnel * 0.34;
        col *= 0.82 + diff1 * 0.26;

        // Calm velvety center valley so chrome NGUYỄN QUỐC BẢO stays super legible
        float centerDip = exp(-dot(uv - vec2(0.5, 0.5), uv - vec2(0.5, 0.5)) * 6.5);
        col *= 1.0 - centerDip * 0.26;

        // Gentle vignette
        float vig = smoothstep(1.18, 0.25, length((uv - 0.5) * vec2(1.25, 1.1)));
        col *= mix(0.62, 1.05, vig);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compileShader = (type: number, src: string) => {
      if (!gl) return null;
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    if (gl) {
      const vs = compileShader(gl.VERTEX_SHADER, vertSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            const aPos = gl.getAttribLocation(program, 'aPos');
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
            uTime = gl.getUniformLocation(program, 'uTime');
            uRes = gl.getUniformLocation(program, 'uRes');
            uMouse = gl.getUniformLocation(program, 'uMouse');
          } else {
            gl.deleteProgram(program);
            program = null;
          }
        }
      }
    }

    // Slightly softer internal buffer keeps liquid silk super smooth and cuts GPU shader work ~60%
    const dpr = Math.min(window.devicePixelRatio || 1, 0.8);

    const resizeCanvas = () => {
      if (!canvas) return;
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      if (gl && program) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let normMx = 0.5;
    let normMy = 0.5;
    let curMx = 0.5;
    let curMy = 0.5;

    const handleMoveNorm = (e: PointerEvent) => {
      normMx = e.clientX / window.innerWidth;
      normMy = 1.0 - e.clientY / window.innerHeight;
    };
    window.addEventListener('pointermove', handleMoveNorm, { passive: true });

    const startTime = performance.now();
    let pageVisible = !document.hidden;

    const tick = (now: number) => {
      if (!pageVisible) {
        rafId = 0;
        return;
      }
      const elapsed = (now - startTime) * 0.001;

      curMx += (normMx - curMx) * 0.05;
      curMy += (normMy - curMy) * 0.05;

      if (gl && program && canvas) {
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uMouse, curMx, curMy);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      if (worldRef.current) {
        worldRef.current.style.setProperty('--mx', `${currentX.toFixed(2)}px`);
        worldRef.current.style.setProperty('--my', `${currentY.toFixed(2)}px`);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible && !rafId && !closingRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closeIntro();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('keydown', handleKey);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointermove', handleMoveNorm);
      window.removeEventListener('keydown', handleKey);
      if (rafId) window.cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (!closingRef.current) {
        cleanupClasses();
      }
    };
  }, [cleanupClasses, closeIntro]);

  if (!visible) return null;

  let charIndex = 0;

  return (
      <div
        ref={introRef}
        id="qb-intro"
        className="qb-intro"
        role="dialog"
        aria-modal="true"
        aria-label="Portfolio Introduction"
        onClick={(e) => closeIntro(e.detail ? e.clientX : undefined, e.detail ? e.clientY : undefined)}
      >
        {/* Real-time WebGL Fluid Silk Wave Background (falls back to Mẫu 2 image) */}
        <div className="qb-intro-bg" aria-hidden="true">
          <canvas ref={canvasRef} className="qb-wave-canvas" />
          <div className="qb-grain" />
          <div className="qb-vignette" />
        </div>

        {/* Top Chrome */}
        <div className="qb-top">
          <div className="qb-brand">
            {wordmark.silverWords.length > 0 ? (
              <>
                {wordmark.silverWords.join(' ')}{' '}
                <span className="qb-brand-accent">{wordmark.roseWord}</span>
              </>
            ) : (
              displayName
            )}
          </div>
          <button
            type="button"
            className="qb-skip"
            onClick={(e) => {
              e.stopPropagation();
              closeIntro(e.clientX, e.clientY);
            }}
          >
            Skip
          </button>
        </div>

        {/* Phase 1: Chrome Splash */}
        <div className="qb-pre" aria-hidden="true">
          <h1 className="qb-wordmark">
            {wordmark.silverWords.map((word, wIdx) => (
              <span className="qb-pw-group" key={`sw-${wIdx}`}>
                {Array.from(word).map((ch, i) => {
                  const idx = charIndex++;
                  return (
                    <span className="qb-pw" key={`sc-${wIdx}-${i}`}>
                      <span
                        className="qb-chr-silver"
                        style={{ '--i': idx } as React.CSSProperties}
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </span>
            ))}
            <span className="qb-pw-group">
              {Array.from(wordmark.roseWord).map((ch, i) => {
                const idx = charIndex++;
                return (
                  <span className="qb-pw" key={`rc-${i}`}>
                    <span
                      className="qb-chr-rose"
                      style={{ '--i': idx } as React.CSSProperties}
                    >
                      {ch}
                    </span>
                  </span>
                );
              })}
            </span>
          </h1>
          <p className="qb-tagline">{tagline}</p>
        </div>

        {/* Phase 2: Exact ductam24vn-style 3D Floating Glass Cards & Icon Tiles */}
        <div className="qb-scene" aria-hidden="true">
          <div className="qb-world" ref={worldRef}>
            {refCards.map((card) => (
              <div
                key={card.id}
                data-slot={card.id}
                className={`qb-float-wrap${card.hideMobile ? ' qb-hide-mobile' : ''}`}
                style={card.style}
              >
                <div className="qb-cm">
                  <div className="qb-ci">
                    <div className="qb-ref-card">
                      <div className="qb-ref-head">
                        <span className="qb-ref-badge">{card.icon}</span>
                        <span className="qb-ref-cat">{card.label}</span>
                      </div>
                      <p className="qb-ref-title">{card.title}</p>
                      <p className="qb-ref-desc">{card.desc}</p>
                      <div className="qb-ref-bars">
                        <span className="qb-ref-bar b1" />
                        <span className="qb-ref-bar b2" />
                        <span className="qb-ref-bar b3" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {refTiles.map((tile) => (
              <div
                key={tile.id}
                data-slot={tile.id}
                className={`qb-float-wrap${tile.hideMobile ? ' qb-hide-mobile' : ''}`}
                style={tile.style}
              >
                <div className="qb-cm">
                  <div className="qb-ci">
                    <div className={tile.cls}>{tile.content}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom-left Masked 3-line Title (matching reference punctuation & accent) */}
        <h2 className="qb-hero-title" aria-hidden="true">
          <span className="qb-ln">
            <span className="qb-chr-silver" style={{ '--i': 0 } as React.CSSProperties}>
              CODE,
            </span>
          </span>
          <span className="qb-ln">
            <span className="qb-chr-silver" style={{ '--i': 1 } as React.CSSProperties}>
              DESIGN,
            </span>
          </span>
          <span className="qb-ln">
            <span className="qb-hero-accent" style={{ '--i': 2 } as React.CSSProperties}>
              INNOVATE.
            </span>
          </span>
        </h2>

        {/* Bottom-center Click-to-Enter Pill */}
        <div className="qb-go" aria-hidden="true">
          <span className="qb-go-dot" />
          <span>Click anywhere to enter</span>
        </div>
      </div>
  );
}

