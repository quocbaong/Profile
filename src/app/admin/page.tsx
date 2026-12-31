'use client';

import React from 'react';
import { useAdminData } from '@/context/AdminDataContext';
import {
  FolderGit2,
  History,
  Briefcase,
  Code2,
  MessageSquare,
  MailWarning,
  User,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { stats, projects, experiences, services, skills, messages } = useAdminData();

  const totalProjects = stats.total_projects ?? projects.length;
  const totalExperiences = stats.total_experiences ?? experiences.length;
  const totalServices = stats.total_services ?? services.length;
  const totalSkills = stats.total_skills ?? skills.length;
  const totalMessages = stats.total_messages ?? messages.length;
  const unreadMessages =
    stats.unread_messages ?? messages.filter((m) => !m.is_read).length;

  const cards = [
    {
      label: 'Dự án',
      value: totalProjects,
      icon: FolderGit2,
      color: '#2563eb',
      bg: '#eff6ff',
      href: '/admin/projects',
    },
    {
      label: 'Kinh nghiệm',
      value: totalExperiences,
      icon: History,
      color: '#0891b2',
      bg: '#ecfeff',
      href: '/admin/experiences',
    },
    {
      label: 'Dịch vụ',
      value: totalServices,
      icon: Briefcase,
      color: '#059669',
      bg: '#ecfdf5',
      href: '/admin/services',
    },
    {
      label: 'Kỹ năng',
      value: totalSkills,
      icon: Code2,
      color: '#4f46e5',
      bg: '#eef2ff',
      href: '/admin/skills',
    },
    {
      label: 'Tin nhắn',
      value: totalMessages,
      icon: MessageSquare,
      color: '#7c3aed',
      bg: '#f5f3ff',
      href: '/admin/messages',
    },
    {
      label: 'Chưa đọc',
      value: unreadMessages,
      icon: MailWarning,
      color: '#d97706',
      bg: '#fffbeb',
      href: '/admin/messages',
    },
  ];

  const quickActions = [
    { label: 'Quản lý Dự án', href: '/admin/projects', icon: FolderGit2, primary: true },
    { label: 'Kinh nghiệm', href: '/admin/experiences', icon: History, primary: false },
    { label: 'Dịch vụ', href: '/admin/services', icon: Briefcase, primary: false },
    { label: 'Kỹ năng', href: '/admin/skills', icon: Code2, primary: false },
    { label: 'Thông tin cá nhân', href: '/admin/settings', icon: User, primary: false },
    { label: 'Hộp thư Liên hệ', href: '/admin/messages', icon: MessageSquare, primary: false },
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
          Tổng quan Bảng điều khiển
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
          Xin chào! Dưới đây là tình trạng dữ liệu trên portfolio của bạn.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(168px, 1fr))',
          gap: '0.875rem',
          marginBottom: '1.75rem',
        }}
      >
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link key={idx} href={card.href} style={{ textDecoration: 'none' }}>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.625rem',
                  padding: '0.95rem 1.1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  cursor: 'pointer',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <p
                    style={{
                      color: '#64748b',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      margin: '0 0 0.3rem 0',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {card.label}
                  </p>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', lineHeight: 1, margin: 0 }}>
                    {card.value}
                  </h3>
                </div>
                <div
                  style={{
                    backgroundColor: card.bg,
                    color: card.color,
                    padding: '0.55rem',
                    borderRadius: '0.5rem',
                    display: 'flex',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '0.75rem',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
        }}
      >
        <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#0f172a', marginBottom: '1rem' }}>
          Thao tác Nhanh
        </h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                style={{
                  backgroundColor: action.primary ? '#2563eb' : '#f8fafc',
                  color: action.primary ? '#ffffff' : '#334155',
                  border: action.primary ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  padding: '0.625rem 1.15rem',
                  borderRadius: '0.5rem',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  transition: 'all 0.15s',
                }}
              >
                <Icon size={15} />
                <span>{action.label}</span>
                <ArrowUpRight size={15} />
              </Link>
            );
          })}
        </div>
        <p style={{ marginTop: '1rem', marginBottom: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
          Lưu ý: Trang chủ public đang cache ISR 60 giây, các chỉnh sửa sẽ xuất hiện ngoài website tối đa sau ~1 phút.
        </p>
      </div>
    </div>
  );
}
