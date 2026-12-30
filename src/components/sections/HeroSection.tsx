'use client';

import React from 'react';
import CyberHeroCanvas from '@/components/common/CyberHeroCanvas';
import CyberAvatarVideo from '@/components/common/CyberAvatarVideo';
import { SectionId, ProfileInfo } from '@/types';

interface HeroSectionProps {
  scrollTo: (id: SectionId) => void;
  profile?: ProfileInfo | null;
}

export default function HeroSection({ scrollTo, profile }: HeroSectionProps) {
  const displayName = profile?.name || 'Nguyễn Quốc Bảo';
  const displayRole = profile?.title || 'SOFTWARE ENGINEER';
  const displayStatus = profile?.subtitle?.trim() || 'STATUS: AVAILABLE FOR ARCHITECTURE & DEV';
  const displayLoc = profile?.address?.trim() || 'VN // UTC+07';
  const rawFirstPara = (profile?.about_description || '')
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .find(Boolean) || '';
  const displayDesc =
    rawFirstPara || 'Architecting resilient distributed systems & futuristic web experiences.';

  return (
    <section id="home" className="cy-hero">
      {/* Subtle 3D HUD grid backdrop + receding perspective floor */}
      <div className="cy-hero-grid" aria-hidden="true" />
      <div className="cy-hero-floor" aria-hidden="true" />

      <div className="cy-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="cy-hud-frame">
          <div className="cy-hero-inner">
            {/* Left Column: Command Center Copy */}
            <div className="cy-hero-copy">
              <div className="cy-status-pill">
                <span className="cy-status-dot" />
                <span>{displayStatus}</span>
              </div>

              <h1 className="cy-hero-name">{displayName}</h1>
              <h2 className="cy-hero-role">{displayRole}</h2>

              <p className="cy-hero-desc">{displayDesc}</p>

              <div className="cy-hero-actions">
                <button
                  type="button"
                  className="cy-btn-primary"
                  onClick={() => scrollTo('portfolio')}
                >
                  EXPLORE WORK
                </button>
                <button
                  type="button"
                  className="cy-btn-secondary"
                  onClick={() => scrollTo('contact')}
                >
                  CONNECT
                </button>
              </div>

              <div className="cy-telemetry-row">
                <span className="cy-chip-mono">
                  LOC: <strong>{displayLoc}</strong>
                </span>
              </div>
            </div>

            {/* Right Column: Holographic 3D Wireframe Sphere + Transparent Animated 3D Character Video */}
            <div className="cy-hero-visual">
              <CyberHeroCanvas />
              <CyberAvatarVideo
                webmSrc="/video/avatar-alpha.webm?v=3"
                posterSrc="/video/avatar-poster.png?v=3"
                alt={displayName}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
