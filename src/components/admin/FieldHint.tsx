'use client';

import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface FieldHintProps {
  text: string;
}

export default function FieldHint({ text }: FieldHintProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      style={{
        position: 'relative',
        top: '2px',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        marginLeft: '0.35rem',
        lineHeight: 0,
      }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span
        tabIndex={0}
        role="button"
        aria-label={text}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: open ? '#2563eb' : '#64748b',
          cursor: 'help',
          outline: 'none',
          transition: 'color 0.15s ease',
        }}
      >
        <Info size={13} strokeWidth={2} aria-hidden="true" style={{ display: 'block' }} />
      </span>

      {open && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '-10px',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontSize: '0.75rem',
            fontWeight: 500,
            lineHeight: 1.45,
            padding: '0.5rem 0.7rem',
            borderRadius: '0.45rem',
            boxShadow: '0 10px 20px -5px rgba(15, 23, 42, 0.25)',
            width: 'max-content',
            maxWidth: '260px',
            whiteSpace: 'normal',
            zIndex: 120,
            pointerEvents: 'none',
          }}
        >
          {text}
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '100%',
              left: '12px',
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '5px solid #0f172a',
            }}
          />
        </span>
      )}
    </span>
  );
}
