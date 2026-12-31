'use client';

import React, { useEffect, useState } from 'react';
import { updateAdminProfile, uploadImageFile } from '@/lib/adminApi';
import { getProjectImageUrl } from '@/lib/apiClient';
import { useAdminData } from '@/context/AdminDataContext';
import { useAdminFeedback } from '@/context/AdminToastContext';
import { Save, Upload, CheckCircle2, User, Mail, Globe, Sparkles, FileText, ExternalLink } from 'lucide-react';
import FieldHint from '@/components/admin/FieldHint';

export default function AdminSettingsPage() {
  const { profile, refreshProfile } = useAdminData();
  const { toast } = useAdminFeedback();
  const [saving, setSaving] = useState(false);
  const [uploadingAbout, setUploadingAbout] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    title: profile?.title || '',
    subtitle: profile?.subtitle || '',
    about_title: profile?.about_title || '',
    about_description: profile?.about_description || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    hero_image: profile?.hero_image || '',
    about_image: profile?.about_image || '',
    resume_url: profile?.resume_url || '',
    github_url: profile?.github_url || '',
    linkedin_url: profile?.linkedin_url || '',
    facebook_url: profile?.facebook_url || '',
    instagram_url: profile?.instagram_url || '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        title: profile.title || '',
        subtitle: profile.subtitle || '',
        about_title: profile.about_title || '',
        about_description: profile.about_description || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
        hero_image: profile.hero_image || '',
        about_image: profile.about_image || '',
        resume_url: profile.resume_url || '',
        github_url: profile.github_url || '',
        linkedin_url: profile.linkedin_url || '',
        facebook_url: profile.facebook_url || '',
        instagram_url: profile.instagram_url || '',
      });
    }
  }, [profile]);

  const handleUploadAboutImage = async (file: File) => {
    setUploadingAbout(true);
    try {
      const res = await uploadImageFile(file);
      if (res && res.url) {
        setFormData((prev) => ({ ...prev, about_image: res.url }));
        toast.success('Đã tải ảnh lên thành công!');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tải ảnh thất bại';
      toast.error(msg);
    } finally {
      setUploadingAbout(false);
    }
  };
  const handleUploadCV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setUploadingCV(true);
    try {
      const res = await uploadImageFile(file);
      if (res && res.url) {
        setFormData((prev) => ({ ...prev, resume_url: res.url }));
        toast.success('Đã tải file CV lên thành công!');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tải file CV thất bại';
      toast.error(msg);
    } finally {
      setUploadingCV(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ text: '', isError: false });

    try {
      await updateAdminProfile(formData);
      await refreshProfile();
      setStatusMsg({ text: 'Cập nhật thông tin thành công!', isError: false });
      toast.success('Cập nhật thông tin thành công!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cập nhật thông tin thất bại';
      setStatusMsg({ text: msg, isError: true });
      toast.error(msg);
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMsg({ text: '', isError: false }), 4000);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>Cài đặt Thông tin Cá nhân</h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Quản lý họ tên, tiểu sử, thông tin liên hệ và liên kết mạng xã hội trên toàn bộ website.</p>
      </div>

      {statusMsg.text && (
        <div style={{
          backgroundColor: statusMsg.isError ? '#fef2f2' : '#ecfdf5',
          border: `1px solid ${statusMsg.isError ? '#fecaca' : '#a7f3d0'}`,
          color: statusMsg.isError ? '#b91c1c' : '#047857',
          padding: '0.875rem 1.25rem',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontWeight: 500,
        }}>
          <CheckCircle2 size={18} />
          <span>{statusMsg.text}</span>
        </div>
      )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Card 1: Giới thiệu chính & Hero */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
              <Sparkles size={20} color="#2563eb" />
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Thông tin Tiêu đề & Hero Banner</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Họ và Tên <span style={{ color: '#dc2626' }}>*</span></label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Chức danh nghề nghiệp <span style={{ color: '#dc2626' }}>*</span></label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Full Stack Developer / Software Engineer"
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', lineHeight: 1.2, fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>
                Dòng trạng thái trên Hero (Status Pill / Subtitle)
                <FieldHint text="Hiển thị trong thanh trạng thái phía trên tên ở màn hình đầu (Hero)." />
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="STATUS: AVAILABLE FOR ARCHITECTURE & DEV"
                style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
              />
            </div>
          </div>

          {/* Card 2: Mục Giới thiệu (About Section) */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
              <User size={20} color="#2563eb" />
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Mục Giới thiệu Bản thân (About Me)</h2>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Tiêu đề phần About</label>
              <input
                type="text"
                value={formData.about_title}
                onChange={(e) => setFormData({ ...formData, about_title: e.target.value })}
                placeholder="Professional And Dedicated Full Stack Developer"
                style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', lineHeight: 1.2, fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>
                Nội dung giới thiệu chi tiết
                <FieldHint text="Mỗi lần xuống dòng sẽ tách thành 1 đoạn riêng ở mục About. Đoạn đầu tiên cũng được dùng làm mô tả ngắn trên màn hình Hero." />
              </label>
              <textarea
                rows={5}
                value={formData.about_description}
                onChange={(e) => setFormData({ ...formData, about_description: e.target.value })}
                placeholder="Đoạn văn tự giới thiệu quá trình học tập, kinh nghiệm và đam mê công nghệ..."
                style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none', lineHeight: 1.6 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Ảnh đại diện cá nhân (About Image)</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  value={formData.about_image}
                  onChange={(e) => setFormData({ ...formData, about_image: e.target.value })}
                  style={{ flex: 1, backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
                <label style={{ backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', color: '#334155', padding: '0.625rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  <Upload size={16} /> {uploadingAbout ? 'Tải...' : 'Tải ảnh'}
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleUploadAboutImage(e.target.files[0])} style={{ display: 'none' }} />
                </label>
              </div>
              {formData.about_image && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={getProjectImageUrl(formData.about_image)} alt="About Preview" style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '50%', border: '1px solid #cbd5e1' }} />
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{formData.about_image}</span>
                </div>
              )}
            </div>
          </div>

          {/* Card: Hồ sơ năng lực & CV */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
              <FileText size={20} color="#2563eb" />
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Hồ sơ năng lực & CV (Curriculum Vitae)</h2>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', lineHeight: 1.2, fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>
                File CV cá nhân (PDF/DOCX) hoặc Link tải
                <FieldHint text="Hỗ trợ tải file PDF, DOC, DOCX lên Supabase Cloud." />
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  value={formData.resume_url}
                  onChange={(e) => setFormData({ ...formData, resume_url: e.target.value })}
                  placeholder="Link tải CV hoặc bấm Tải file CV..."
                  style={{ flex: 1, backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
                <label style={{
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  color: '#334155',
                  padding: '0.625rem 1.25rem',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}>
                  <Upload size={16} /> {uploadingCV ? 'Đang tải...' : 'Tải file CV (PDF)'}
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleUploadCV} style={{ display: 'none' }} />
                </label>
              </div>

              {formData.resume_url && formData.resume_url !== '#' && (
                <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: '#eff6ff', borderRadius: '0.5rem', border: '1px solid #bfdbfe' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                    <FileText size={18} color="#2563eb" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8125rem', color: '#1e40af', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {formData.resume_url}
                    </span>
                  </div>
                  <a
                    href={getProjectImageUrl(formData.resume_url)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      fontSize: '0.8125rem',
                      color: '#2563eb',
                      fontWeight: 600,
                      textDecoration: 'none',
                      backgroundColor: '#ffffff',
                      border: '1px solid #bfdbfe',
                      padding: '0.35rem 0.75rem',
                      borderRadius: '0.375rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      flexShrink: 0,
                    }}
                  >
                    <span>Xem thử CV</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Thông tin liên hệ & Mạng xã hội */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
              <Mail size={20} color="#2563eb" />
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Thông tin Liên hệ</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Email nhận tin nhắn</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nbao76296@gmail.com"
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Số điện thoại</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+84 399 609 008"
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', lineHeight: 1.2, fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>
                Địa chỉ / Khu vực
                <FieldHint text="Hiển thị ở mục Liên hệ (Contact) và chip LOC trên màn hình Hero." />
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Ho Chi Minh City, Vietnam"
                style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
              />
            </div>

            {/* Social Links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem' }}>
              <Globe size={18} color="#2563eb" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Liên kết Mạng xã hội</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>GitHub URL</label>
                <input
                  type="text"
                  value={formData.github_url}
                  onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>LinkedIn URL</label>
                <input
                  type="text"
                  value={formData.linkedin_url}
                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Facebook URL</label>
                <input
                  type="text"
                  value={formData.facebook_url}
                  onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Instagram URL</label>
                <input
                  type="text"
                  value={formData.instagram_url}
                  onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>
            </div>
          </div>

          {/* Submit Action Bar */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', paddingBottom: '2.5rem' }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '0.875rem 2rem',
                borderRadius: '0.5rem',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.15s ease',
              }}
            >
              <Save size={18} />
              <span>{saving ? 'Đang lưu...' : 'Lưu tất cả thay đổi'}</span>
            </button>
          </div>
        </form>
    </div>
  );
}
