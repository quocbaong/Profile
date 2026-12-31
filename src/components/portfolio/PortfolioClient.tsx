'use client';

import React, { useState, useEffect } from 'react';
import { submitContactForm, fetchPublicProfile } from '@/lib/apiClient';

import Header from '@/components/common/Header';
import IntroOverlay from '@/components/common/IntroOverlay';
import SocialBar from '@/components/common/SocialBar';
import ScrollToTop from '@/components/common/ScrollToTop';
import HeroSection from '@/components/sections/HeroSection';
import AboutSection from '@/components/sections/AboutSection';
import ExperienceSection from '@/components/sections/ExperienceSection';
import ServiceSection from '@/components/sections/ServiceSection';
import PortfolioSection from '@/components/sections/PortfolioSection';
import ContactSection from '@/components/sections/ContactSection';
import '@/app/cyber.css';
import { SectionId, ContactFormData, ProfileInfo, Project, Service, TechItem, Experience } from '@/types';

interface PortfolioClientProps {
  initialProfile?: ProfileInfo | null;
  initialProjects?: Project[];
  initialServices?: Service[];
  initialSkills?: TechItem[];
  initialExperiences?: Experience[];
}

export default function PortfolioClient({
  initialProfile = null,
  initialProjects = [],
  initialServices = [],
  initialSkills = [],
  initialExperiences = [],
}: PortfolioClientProps) {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [profile, setProfile] = useState<ProfileInfo | null>(initialProfile);
  const [hasExperiences, setHasExperiences] = useState<boolean>(initialExperiences.length > 0);
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    lastname: '',
    email: '',
    subject: '',
    message: '',
  });
  const [formStatus, setFormStatus] = useState<string>('');

  useEffect(() => {
    // If SSR profile was null, fetch on client
    if (!profile) {
      fetchPublicProfile().then((data) => {
        if (data) setProfile(data);
      });
    }
  }, [profile]);

  // Always reset scroll to top (Home) on page load / F5 refresh
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    setActiveSection('home');
  }, []);

  // Scroll spy via IntersectionObserver (zero forced reflows on scroll)
  useEffect(() => {
    const sections: SectionId[] = ['home', 'about', 'experience', 'service', 'portfolio', 'contact'];
    const elements = sections
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = '';
        let bestRatio = 0;
        for (const id of sections) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveSection(bestId);
        }
      },
      {
        threshold: [0, 0.2, 0.4, 0.6],
        rootMargin: '-18% 0px -38% 0px',
      }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [hasExperiences]);

  const scrollTo = (id: SectionId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('Sending message...');
    try {
      await submitContactForm(formData);
      setFormStatus('Thank you! Your message has been sent successfully.');
      setFormData({ name: '', lastname: '', email: '', subject: '', message: '' });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to send message. Please try again.';
      setFormStatus(`Error: ${errorMsg}`);
    }
    setTimeout(() => setFormStatus(''), 5000);
  };

  return (
    <div className="cyber-app">
      {/* Intro Overlay */}
      <IntroOverlay
        profile={profile}
        projects={initialProjects}
        services={initialServices}
        skills={initialSkills}
      />

      {/* Top Floating Cyber HUD Navbar */}
      <Header
        activeSection={activeSection}
        scrollTo={scrollTo}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        profile={profile}
        showExperience={hasExperiences}
      />

      {/* Fixed Right Social Bar */}
      <SocialBar profile={profile} />

      {/* Main Cyber HUD Content */}
      <main>
        <HeroSection scrollTo={scrollTo} profile={profile} />
        <AboutSection scrollTo={scrollTo} profile={profile} initialSkills={initialSkills} />
        <ExperienceSection initialExperiences={initialExperiences} onHasData={setHasExperiences} />
        <ServiceSection scrollTo={scrollTo} initialServices={initialServices} />
        <PortfolioSection initialProjects={initialProjects} />
        <ContactSection
          formData={formData}
          setFormData={setFormData}
          formStatus={formStatus}
          handleContactSubmit={handleContactSubmit}
          profile={profile}
        />
        <footer className="cy-footer">
          <div className="cy-container">
            <p className="cy-footer-copy">
              © 2026 {(profile?.name || 'Nguyễn Quốc Bảo').trim()}
            </p>
          </div>
        </footer>
        <ScrollToTop />
      </main>
    </div>
  );
}
