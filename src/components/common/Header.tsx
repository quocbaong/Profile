'use client';

import React from 'react';
import { getProjectImageUrl } from '@/lib/apiClient';
import { ProfileInfo, SectionId } from '@/types';

interface HeaderProps {
  activeSection: string;
  scrollTo: (id: SectionId) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  profile?: ProfileInfo | null;
  showExperience?: boolean;
}

export default function Header({
  activeSection,
  scrollTo,
  mobileMenuOpen,
  setMobileMenuOpen,
  profile,
  showExperience = false,
}: HeaderProps) {
  const navItems: { id: SectionId; label: string }[] = [
    { id: 'home', label: 'HOME' },
    { id: 'about', label: 'ABOUT' },
    ...(showExperience ? [{ id: 'experience' as SectionId, label: 'EXPERIENCE' }] : []),
    { id: 'service', label: 'STACK' },
    { id: 'portfolio', label: 'PROJECTS' },
    { id: 'contact', label: 'CONTACT' },
  ];

  const resumeHref =
    profile?.resume_url && profile.resume_url !== '#'
      ? getProjectImageUrl(profile.resume_url)
      : undefined;

  return (
    <header id="header" className="cy-header">
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          scrollTo('home');
        }}
        className="cy-brand"
        aria-label="Home"
      >
        <img
          src="/images/portfar/logo_b_slanted.png"
          alt="Logo"
          className="cy-brand-logo"
        />
      </a>

      <ul className={`cy-nav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {navItems.map((item) => (
          <li key={item.id} className={activeSection === item.id ? 'active' : ''}>
            <a
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(item.id);
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>

      {resumeHref ? (
        <a
          href={resumeHref}
          target="_blank"
          rel="noreferrer"
          download
          className="cy-btn-resume"
        >
          RESUME
        </a>
      ) : (
        <button
          type="button"
          className="cy-btn-resume"
          onClick={() => scrollTo('contact')}
        >
          RESUME
        </button>
      )}

      <button
        type="button"
        className="cy-mobile-toggle"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle mobile menu"
      >
        <i className={mobileMenuOpen ? 'fa fa-times' : 'fa fa-bars'} />
      </button>
    </header>
  );
}
