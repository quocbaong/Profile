'use client';

import React, { useEffect, useState } from 'react';
import TechIcon from '@/components/common/TechIcon';
import { getProjectImageUrl, fetchPublicSkills } from '@/lib/apiClient';
import { SectionId, ProfileInfo, TechItem } from '@/types';

interface AboutSectionProps {
  scrollTo: (id: SectionId) => void;
  profile?: ProfileInfo | null;
  initialSkills?: TechItem[];
}

interface TechMainCategory {
  id: string;
  label: string;
  match: (item: TechItem) => boolean;
}

const normalizeCategory = (category?: string) => (category || '').trim().toLowerCase();

const KNOWN_TECH_CATEGORIES = new Set([
  'language',
  'frontend',
  'backend',
  'database',
  'devops',
  'cloud',
  'tools',
]);

const TECH_CATEGORIES: TechMainCategory[] = [
  {
    id: 'languages',
    label: 'Languages',
    match: (s) => normalizeCategory(s.category) === 'language',
  },
  {
    id: 'frameworks',
    label: 'Frontend & Backend',
    match: (s) => {
      const c = normalizeCategory(s.category);
      return c === 'frontend' || c === 'backend';
    },
  },
  {
    id: 'cloud_devops',
    label: 'DB & Tools',
    match: (s) => {
      const c = normalizeCategory(s.category);
      return c === 'database' || c === 'devops' || c === 'cloud' || c === 'tools';
    },
  },
  {
    id: 'other',
    label: 'Other',
    match: (s) => !KNOWN_TECH_CATEGORIES.has(normalizeCategory(s.category)),
  },
];

const MAX_COLLAPSED_SKILLS = 10;

export default function AboutSection({ scrollTo, profile, initialSkills = [] }: AboutSectionProps) {
  const [skills, setSkills] = useState<TechItem[]>(initialSkills);
  const [activeTechTab, setActiveTechTab] = useState<string>('all');
  const [showAllSkills, setShowAllSkills] = useState<boolean>(false);

  useEffect(() => {
    if (initialSkills.length === 0) {
      fetchPublicSkills().then((data) => {
        if (data && Array.isArray(data)) {
          const mapped: TechItem[] = data.map((sk: unknown) => {
            const item = sk as Record<string, unknown>;
            return {
              name: typeof item.name === 'string' ? item.name : '',
              category: typeof item.category === 'string' ? item.category : '',
              color: typeof item.color === 'string' ? item.color : '#5ce1ff',
              icon: typeof item.icon === 'string' ? item.icon : undefined,
            };
          });
          setSkills(mapped);
        }
      });
    }
  }, [initialSkills]);

  const photo = profile?.about_image ? getProjectImageUrl(profile.about_image) : '/images/about.jpg';
  const paragraphs = (profile?.about_description || '')
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const visibleTabs = TECH_CATEGORIES.filter((cat) => skills.some((s) => cat.match(s)));
  const activeCat = visibleTabs.find((cat) => cat.id === activeTechTab);
  const filteredSkills = activeCat ? skills.filter((s) => activeCat.match(s)) : skills;
  const shouldClampAll = activeTechTab === 'all' && filteredSkills.length > MAX_COLLAPSED_SKILLS;
  const displayedSkills =
    shouldClampAll && !showAllSkills
      ? filteredSkills.slice(0, MAX_COLLAPSED_SKILLS - 1)
      : filteredSkills;
  const hiddenCount = filteredSkills.length - displayedSkills.length;

  return (
    <section id="about" className="cy-section">
      <div className="cy-container">
        <div className="cy-sec-head">
          <span className="cy-sec-kicker">{'// ABOUT_PROFILE'}</span>
          <h2 className="cy-sec-title">{profile?.about_title || 'About Me'}</h2>
        </div>

        <div className="cy-about-grid">
          <div className="cy-about-photo cy-card">
            <img src={photo} alt={profile?.name || 'Nguyễn Quốc Bảo'} />
          </div>

          <div className="cy-about-copy">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
            ) : (
              <p>
                Passionate Software Engineer focused on designing scalable backend architectures,
                clean RESTful APIs, and responsive full-stack web experiences with modern engineering practices.
              </p>
            )}

            <div className="cy-author-strip">
              <div>
                <div className="cy-author-name">{profile?.name || 'Nguyễn Quốc Bảo'}</div>
                <div className="cy-author-role">{profile?.title || 'Software Engineer'}</div>
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => scrollTo('contact')}
                  className="cy-btn-primary"
                  style={{ padding: '10px 20px', fontSize: '11.5px' }}
                >
                  GET IN TOUCH
                </button>
                {profile?.resume_url && profile.resume_url !== '#' && (
                  <a
                    href={getProjectImageUrl(profile.resume_url)}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="cy-btn-secondary"
                    style={{ padding: '10px 20px', fontSize: '11.5px' }}
                  >
                    DOWNLOAD CV <i className="fa fa-download" />
                  </a>
                )}
              </div>
            </div>

            {skills.length > 0 && (
              <div className="cy-stack-block">
                <div className="cy-stack-topbar">
                  <span className="cy-sec-kicker">{'// TECH_STACK'}</span>
                  <div className="cy-stack-tabs" role="tablist" aria-label="Filter tech stack">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTechTab === 'all'}
                      className={`cy-stack-tab ${activeTechTab === 'all' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveTechTab('all');
                        setShowAllSkills(false);
                      }}
                    >
                      ALL
                    </button>
                    {visibleTabs.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTechTab === cat.id}
                        className={`cy-stack-tab ${activeTechTab === cat.id ? 'active' : ''}`}
                        onClick={() => {
                          setActiveTechTab(cat.id);
                          setShowAllSkills(false);
                        }}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cy-stack-tile-grid">
                  {displayedSkills.map((tech) => (
                    <div
                      key={`${activeTechTab}-${tech.name}`}
                      className="cy-stack-tile"
                      style={{ '--tile-accent': tech.color || '#00e5ff' } as React.CSSProperties}
                      title={tech.name}
                    >
                      <span
                        className="cy-stack-tile-icon"
                        style={{ color: tech.color || '#5ce1ff' }}
                      >
                        <TechIcon name={tech.name} icon={tech.icon} monochrome={false} />
                      </span>
                      <span className="cy-stack-tile-name">{tech.name}</span>
                    </div>
                  ))}

                  {shouldClampAll && !showAllSkills && (
                    <button
                      type="button"
                      className="cy-stack-tile cy-stack-tile--more"
                      onClick={() => setShowAllSkills(true)}
                      aria-label={`Show ${hiddenCount} more skills`}
                    >
                      <span className="cy-stack-tile-count">+{hiddenCount}</span>
                      <span className="cy-stack-tile-name">More</span>
                    </button>
                  )}

                  {shouldClampAll && showAllSkills && (
                    <button
                      type="button"
                      className="cy-stack-tile cy-stack-tile--more"
                      onClick={() => setShowAllSkills(false)}
                      aria-label="Show fewer skills"
                    >
                      <span className="cy-stack-tile-icon">
                        <i className="fa fa-chevron-up" style={{ fontSize: '18px' }} />
                      </span>
                      <span className="cy-stack-tile-name">Less</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
