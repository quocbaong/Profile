'use client';

import React from 'react';
import { ContactFormData, ProfileInfo } from '@/types';

interface ContactSectionProps {
  formData: ContactFormData;
  setFormData: React.Dispatch<React.SetStateAction<ContactFormData>>;
  formStatus: string;
  handleContactSubmit: (e: React.FormEvent) => void;
  profile?: ProfileInfo | null;
}

export default function ContactSection({
  formData,
  setFormData,
  formStatus,
  handleContactSubmit,
  profile,
}: ContactSectionProps) {
  return (
    <section id="contact" className="cy-section">
      <div className="cy-container">
        <div className="cy-sec-head cy-sec-head--center">
          <span className="cy-sec-kicker">{'// ESTABLISH_LINK'}</span>
          <h2 className="cy-sec-title">Get In Touch</h2>
        </div>

        <div className="cy-contact-info-grid">
          <div className="cy-card cy-info-card">
            <div className="cy-info-icon">
              <i className="fa fa-map-marker" />
            </div>
            <div>
              <h4>Address</h4>
              <p>{profile?.address || 'Vietnam'}</p>
            </div>
          </div>

          <div className="cy-card cy-info-card">
            <div className="cy-info-icon">
              <i className="fa fa-envelope" />
            </div>
            <div>
              <h4>Email</h4>
              <p>{profile?.email || 'contact@quocbao.click'}</p>
            </div>
          </div>

          <div className="cy-card cy-info-card">
            <div className="cy-info-icon">
              <i className="fa fa-phone" />
            </div>
            <div>
              <h4>Phone</h4>
              <p>{profile?.phone || '+84'}</p>
            </div>
          </div>
        </div>

        {formStatus && <div className="cy-form-status">{formStatus}</div>}

        <div className="cy-card cy-form-wrap">
          <form onSubmit={handleContactSubmit} className="cy-form-grid">
            <input
              type="text"
              required
              className="cy-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="First Name"
            />
            <input
              type="text"
              className="cy-input"
              value={formData.lastname}
              onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
              placeholder="Last Name"
            />
            <input
              type="email"
              required
              className="cy-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Email Address"
            />
            <input
              type="text"
              required
              className="cy-input"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="Subject"
            />
            <textarea
              required
              rows={5}
              className="cy-textarea cy-form-full"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Your Message..."
            />
            <div className="cy-form-full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="cy-btn-primary">
                SEND MESSAGE <span aria-hidden="true">&gt;</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
