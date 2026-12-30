'use client';

import React, { useEffect, useState } from 'react';
import { fetchPublicServices } from '@/lib/apiClient';
import { SectionId, Service } from '@/types';

interface ServiceSectionProps {
  scrollTo: (id: SectionId) => void;
  initialServices?: Service[];
}

export default function ServiceSection({ scrollTo, initialServices = [] }: ServiceSectionProps) {
  const [services, setServices] = useState<Service[]>(initialServices);

  useEffect(() => {
    if (initialServices.length === 0) {
      fetchPublicServices().then((data) => {
        if (data && Array.isArray(data)) {
          const mapped = data.map((s: unknown) => {
            const item = s as Record<string, unknown>;
            return {
              title: typeof item.title === 'string' ? item.title : '',
              iconClass: typeof item.icon_class === 'string' ? item.icon_class : 'fi flaticon-laptop',
              desc: typeof item.description === 'string' ? item.description : '',
            };
          });
          setServices(mapped);
        }
      });
    }
  }, [initialServices]);

  const gridClass =
    services.length === 1
      ? 'cy-services-grid cy-services-grid--1'
      : services.length === 2 || services.length === 4
        ? 'cy-services-grid cy-services-grid--2'
        : 'cy-services-grid cy-services-grid--3';

  return (
    <section id="service" className="cy-section">
      <div className="cy-container">
        <div className="cy-sec-head cy-sec-head--center">
          <span className="cy-sec-kicker">{'// CAPABILITIES'}</span>
          <h2 className="cy-sec-title">Systems &amp; Services</h2>
        </div>

        <div className={gridClass}>
          {services.map((service, idx) => (
            <div key={idx} className="cy-card cy-service-card">
              <div className="cy-service-top">
                <div className="cy-service-icon">
                  <i className={service.iconClass} />
                </div>
                <span className="cy-service-idx">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.desc}</p>
              <button
                type="button"
                onClick={() => scrollTo('portfolio')}
                className="cy-service-link"
              >
                VIEW WORKS &rarr;
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
