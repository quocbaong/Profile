'use client';

import React, { useEffect, useRef, useState } from 'react';
import { fetchPublicExperiences } from '@/lib/apiClient';
import { Experience } from '@/types';

interface ExperienceSectionProps {
  initialExperiences?: Experience[];
  onHasData?: (hasData: boolean) => void;
}

export default function ExperienceSection({ initialExperiences = [], onHasData }: ExperienceSectionProps) {
  const [experiences, setExperiences] = useState<Experience[]>(initialExperiences);
  const [visibleSet, setVisibleSet] = useState<Set<number>>(() => new Set());
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialExperiences.length === 0) {
      fetchPublicExperiences().then((data) => {
        if (data && Array.isArray(data)) {
          const mapped: Experience[] = data.map((e: unknown) => {
            const item = e as Record<string, unknown>;
            return {
              id: String(item.id || ''),
              role: typeof item.role === 'string' ? item.role : '',
              company: typeof item.company === 'string' ? item.company : '',
              location: typeof item.location === 'string' ? item.location : undefined,
              period: typeof item.period === 'string' ? item.period : '',
              description: typeof item.description === 'string' ? item.description : '',
              tags: typeof item.tags === 'string' ? item.tags : undefined,
            };
          });
          setExperiences(mapped);
          onHasData?.(mapped.length > 0);
        }
      });
    }
  }, [initialExperiences, onHasData]);

  // Staggered scroll reveal for each timeline item + scroll-linked spine beam
  useEffect(() => {
    const container = timelineRef.current;
    if (!container || experiences.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = Array.from(container.querySelectorAll<HTMLElement>('.cy-timeline-item'));

    if (reducedMotion) {
      const raf = window.requestAnimationFrame(() => {
        setVisibleSet(new Set(items.map((_, i) => i)));
        if (progressRef.current) {
          progressRef.current.style.transform = 'scaleY(1)';
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }

    // Reveal timeline items as they enter viewport (or are already scrolled past)
    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: number[] = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.85) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            if (!Number.isNaN(idx)) newlyVisible.push(idx);
            observer.unobserve(entry.target);
          }
        });
        if (newlyVisible.length > 0) {
          setVisibleSet((prev) => {
            const next = new Set(prev);
            let changed = false;
            newlyVisible.forEach((i) => {
              if (!next.has(i)) {
                next.add(i);
                changed = true;
              }
            });
            return changed ? next : prev;
          });
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
    );

    items.forEach((el) => observer.observe(el));

    // Scroll-linked progress beam along the timeline spine
    let rafId = 0;
    const updateBeam = () => {
      rafId = 0;
      const beam = progressRef.current;
      if (!beam || !container) return;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.72;
      const total = Math.max(1, rect.height - vh * 0.18);
      const raw = (start - rect.top) / total;
      const clamped = Math.max(0, Math.min(1, raw));
      beam.style.transform = `scaleY(${clamped.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBeam);
    };

    updateBeam();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [experiences.length]);

  if (experiences.length === 0) return null;

  return (
    <section id="experience" className="cy-section">
      <div className="cy-container">
        <div className="cy-sec-head cy-sec-head--center">
          <span className="cy-sec-kicker">{'// WORK_EXPERIENCE'}</span>
          <h2 className="cy-sec-title">Experience</h2>
        </div>

        <div
          ref={timelineRef}
          className={`cy-timeline ${experiences.length === 1 ? 'cy-timeline--single' : 'cy-timeline--multi'}`}
        >
          {/* Continuous scroll-linked neon spine beam */}
          <div className="cy-timeline-track" aria-hidden="true">
            <div ref={progressRef} className="cy-timeline-progress" />
          </div>

          {experiences.map((exp, idx) => {
            const bullets = (exp.description || '')
              .split(/\r?\n+/)
              .map((line) => line.replace(/^[-•*]\s*/, '').trim())
              .filter(Boolean);
            const tagList = (exp.tags || '')
              .split(/[,|·•]/)
              .map((t) => t.trim())
              .filter(Boolean);
            const isVisible = visibleSet.has(idx);

            return (
              <div
                key={exp.id || idx}
                data-idx={idx}
                className={`cy-timeline-item ${isVisible ? 'is-visible' : ''}`}
              >
                <div className="cy-exp-rail">
                  <span className="cy-exp-period">
                    <i className="fa fa-calendar-o" aria-hidden="true" />
                    <span>{exp.period}</span>
                  </span>
                  {exp.location && (
                    <span className="cy-exp-rail-loc">
                      <i className="fa fa-map-marker" aria-hidden="true" /> {exp.location}
                    </span>
                  )}
                </div>

                <div className="cy-timeline-node" aria-hidden="true">
                  <span className="cy-timeline-dot" />
                </div>

                <article className="cy-card cy-exp-card">
                  <div className="cy-exp-head">
                    <div className="cy-exp-identity">
                      <div className="cy-exp-icon" aria-hidden="true">
                        <i className="fa fa-briefcase" />
                      </div>
                      <div>
                        <h3 className="cy-exp-role">{exp.role}</h3>
                        <div className="cy-exp-company">{exp.company}</div>
                      </div>
                    </div>

                    <div className="cy-exp-head-right">
                      <span className="cy-exp-idx">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="cy-exp-period cy-exp-period--mobile">
                        <i className="fa fa-calendar-o" aria-hidden="true" />
                        <span>{exp.period}</span>
                      </span>
                    </div>
                  </div>

                  {exp.location && (
                    <div className="cy-exp-loc-mobile">
                      <i className="fa fa-map-marker" aria-hidden="true" /> {exp.location}
                    </div>
                  )}

                  {bullets.length > 0 && (
                    <ul className="cy-exp-list">
                      {bullets.map((line, bIdx) => (
                        <li
                          key={bIdx}
                          style={{ transitionDelay: `${260 + Math.min(bIdx, 6) * 55}ms` }}
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  )}

                  {tagList.length > 0 && (
                    <div
                      className="cy-exp-foot"
                      style={{ transitionDelay: `${300 + Math.min(bullets.length, 6) * 55}ms` }}
                    >
                      <span className="cy-exp-stack-label">TECH</span>
                      <div className="cy-exp-tags">
                        {tagList.map((tag) => (
                          <span key={tag} className="cy-exp-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
