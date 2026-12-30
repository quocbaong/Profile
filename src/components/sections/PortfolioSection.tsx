'use client';

import React, { useState, useEffect } from 'react';
import { fetchPublicProjects, getProjectImageUrl } from '@/lib/apiClient';
import { Project } from '@/types';

interface PortfolioSectionProps {
  initialProjects?: Project[];
}

export default function PortfolioSection({ initialProjects = [] }: PortfolioSectionProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loading, setLoading] = useState<boolean>(initialProjects.length === 0);

  useEffect(() => {
    if (initialProjects.length === 0) {
      fetchPublicProjects()
        .then((data) => {
          if (data && Array.isArray(data)) {
            const mapped: Project[] = data.map((p: unknown) => {
              const item = p as Record<string, unknown>;
              const rawImage = typeof item.image === 'string' ? item.image : '';
              return {
                id: String(item.id || ''),
                title: typeof item.title === 'string' ? item.title : '',
                category: typeof item.category === 'string' ? item.category : '',
                tags: typeof item.tags === 'string' ? item.tags : '',
                image: getProjectImageUrl(rawImage),
                githubUrl:
                  typeof item.github_url === 'string'
                    ? item.github_url
                    : typeof item.githubUrl === 'string'
                    ? item.githubUrl
                    : '#',
                liveUrl:
                  typeof item.live_url === 'string'
                    ? item.live_url
                    : typeof item.liveUrl === 'string'
                    ? item.liveUrl
                    : undefined,
                description: typeof item.description === 'string' ? item.description : '',
              };
            });
            setProjects(mapped);
          } else {
            setProjects([]);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error('Failed to fetch projects from API:', err);
          setProjects([]);
          setLoading(false);
        });
    }
  }, [initialProjects]);

  return (
    <section id="portfolio" className="cy-section">
      <div className="cy-container">
        <div className="cy-sec-head cy-sec-head--center">
          <span className="cy-sec-kicker">{'// DEPLOYED_SYSTEMS'}</span>
          <h2 className="cy-sec-title">Featured Projects</h2>
        </div>

        {loading ? (
          <div className="cy-card cy-empty">LOADING PROJECTS FROM API...</div>
        ) : projects.length === 0 ? (
          <div className="cy-card cy-empty">NO ACTIVE PROJECTS FOUND.</div>
        ) : (
          <div className="cy-projects-grid">
            {projects.map((project, idx) => {
              const tagList = (project.tags || '')
                .split(/[,|·•]/)
                .map((t) => t.trim())
                .filter(Boolean);

              return (
                <article key={project.id} className="cy-card cy-project-card cy-project-card--overlay">
                  <div className="cy-project-media">
                    {project.image && <img src={project.image} alt={project.title} />}
                  </div>

                  <div className="cy-project-overlay">
                    <div className="cy-project-overlay-meta">
                      <span className="cy-project-cat">
                        {project.category || 'PROJECT'}
                      </span>
                      <span className="cy-project-index">
                        SYS // {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3>{project.title}</h3>
                    <p>{project.description}</p>

                    {tagList.length > 0 && (
                      <div className="cy-project-tags">
                        {tagList.map((tag) => (
                          <span key={tag} className="cy-project-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="cy-project-actions">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="cy-btn-primary"
                        >
                          LIVE DEMO <i className="fa fa-external-link" />
                        </a>
                      ) : (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="cy-btn-primary"
                        >
                          VIEW CODE <i className="fa fa-github" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="cy-btn-secondary"
                        >
                          GITHUB <i className="fa fa-github" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
