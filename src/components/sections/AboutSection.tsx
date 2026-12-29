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

const TECH_CATEGORIES: TechMainCategory[] = [
  {
    id: 'languages',
    label: '01 // Languages',
    match: (s) => (s.category || '').toLowerCase() === 'language',
  },
  {
    id: 'frameworks',
    label: '02 // Frontend & Backend',
    match: (s) => {
      const c = (s.category || '').toLowerCase();
      return c === 'frontend' || c === 'backend';
    },
  },
  {
    id: 'cloud_devops',
    label: '03 // Database, Cloud & Tools',
    match: (s) => {
      const c = (s.category || '').toLowerCase();
      return c === 'database' || c === 'devops' || c === 'tools';
    },
  },
];

export default function AboutSection({ scrollTo, profile, initialSkills = [] }: AboutSectionProps) {
  const [skills, setSkills] = useState<TechItem[]>(initialSkills);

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
  const paragraphs = (profile?.about_description || '').split('\n\n').filter(Boolean);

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
          </div>
        </div>

        {skills.length > 0 && (
          <div className="cy-stack-block">
            <div className="cy-sec-head" style={{ marginBottom: '22px' }}>
              <span className="cy-sec-kicker">{'// TECH_STACK'}</span>
            </div>
            <div className="cy-stack-groups">
              {TECH_CATEGORIES.map((cat) => {
                const items = skills.filter((s) => cat.match(s));
                if (items.length === 0) return null;
                return (
                  <div key={cat.id} className="cy-card cy-stack-card">
                    <div className="cy-stack-label">{cat.label}</div>
                    <div className="cy-tech-pills">
                      {items.map((tech) => (
                        <div key={tech.name} className="cy-tech-pill">
                          <span
                            className="cy-tech-pill-icon"
                            style={{ color: tech.color || '#5ce1ff' }}
                          >
                            <TechIcon name={tech.name} icon={tech.icon} monochrome={false} />
                          </span>
                          <span>{tech.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
