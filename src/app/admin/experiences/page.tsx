'use client';

import React, { useState } from 'react';
import { createExperience, updateExperience, deleteExperience } from '@/lib/adminApi';
import { useAdminData, ExperienceItem } from '@/context/AdminDataContext';
import { useAdminFeedback } from '@/context/AdminToastContext';
import { Plus, Edit, Trash2, X, CheckCircle, XCircle } from 'lucide-react';
import FieldHint from '@/components/admin/FieldHint';

export default function AdminExperiencesPage() {
  const { experiences, refreshExperiences, refreshStats } = useAdminData();
  const { toast, confirm } = useAdminFeedback();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    role: '',
    company: '',
    location: '',
    period: '',
    description: '',
    tags: '',
    sort_order: 0,
    is_active: true,
  });

  const [errorMsg, setErrorMsg] = useState('');

  const handleOpenAdd = () => {
    setEditingId(null);
    setErrorMsg('');
    setFormData({
      role: '',
      company: '',
      location: '',
      period: '',
      description: '',
      tags: '',
      sort_order: experiences.length + 1,
      is_active: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: ExperienceItem) => {
    setEditingId(item.id);
    setErrorMsg('');
    setFormData({
      role: item.role,
      company: item.company,
      location: item.location || '',
      period: item.period,
      description: item.description || '',
      tags: item.tags || '',
      sort_order: item.sort_order,
      is_active: item.is_active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (editingId !== null) {
        await updateExperience(editingId, formData);
        toast.success('Đã cập nhật kinh nghiệm thành công!');
      } else {
        await createExperience(formData);
        toast.success('Đã thêm kinh nghiệm mới!');
      }
      setModalOpen(false);
      await Promise.all([refreshExperiences(), refreshStats()]);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Lỗi khi lưu kinh nghiệm';
      setErrorMsg(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm({
      title: 'Xóa kinh nghiệm',
      message: 'Bạn có chắc chắn muốn xóa kinh nghiệm này? Hành động này không thể hoàn tác.',
      confirmText: 'Xóa kinh nghiệm',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteExperience(id);
      await Promise.all([refreshExperiences(), refreshStats()]);
      toast.success('Đã xóa kinh nghiệm!');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Xóa thất bại';
      toast.error(errorMessage);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
            Quản lý Kinh nghiệm
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
            Quá trình thực tập và làm việc hiển thị trên mục Experience của portfolio.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '0.625rem 1.25rem',
            borderRadius: '0.5rem',
            fontWeight: 600,
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
          }}
        >
          <Plus size={18} /> Thêm Kinh nghiệm
        </button>
      </div>

      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '0.875rem 1.25rem', width: '60px', textAlign: 'center' }}>STT</th>
                <th style={{ padding: '0.875rem 1.25rem' }}>Vị trí</th>
                <th style={{ padding: '0.875rem 1.25rem' }}>Công ty</th>
                <th style={{ padding: '0.875rem 1.25rem' }}>Thời gian</th>
                <th style={{ padding: '0.875rem 1.25rem' }}>Trạng thái</th>
                <th style={{ padding: '0.875rem 1.25rem', textAlign: 'center', width: '110px' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {experiences.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '2.5rem 1.25rem', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                    Chưa có kinh nghiệm nào. Bấm &ldquo;Thêm Kinh nghiệm&rdquo; để bắt đầu.
                  </td>
                </tr>
              ) : (
                experiences.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '1rem 1.25rem', textAlign: 'center', color: '#64748b', fontWeight: 600, fontSize: '0.875rem', verticalAlign: 'middle' }}>
                      {idx + 1}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', verticalAlign: 'middle' }}>
                      <p style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.925rem', margin: 0 }}>{item.role}</p>
                    </td>
                    <td style={{ padding: '1rem 1.25rem', color: '#334155', fontSize: '0.875rem', verticalAlign: 'middle' }}>
                      {item.company}
                      {item.location ? <span style={{ color: '#64748b' }}> — {item.location}</span> : null}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', color: '#475569', fontSize: '0.85rem', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                      {item.period}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', verticalAlign: 'middle' }}>
                      {item.is_active ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', padding: '0.2rem 0.5rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                          <CheckCircle size={12} /> Hiển thị
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '0.2rem 0.5rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                          <XCircle size={12} /> Đang ẩn
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button onClick={() => handleOpenEdit(item)} style={{ backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '0.45rem', borderRadius: '0.375rem', cursor: 'pointer', display: 'flex' }} title="Chỉnh sửa">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '0.45rem', borderRadius: '0.375rem', cursor: 'pointer', display: 'flex' }} title="Xóa">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                {editingId !== null ? 'Chỉnh sửa Kinh nghiệm' : 'Thêm Kinh nghiệm Mới'}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>

            {errorMsg && (
              <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem', marginBottom: '1rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Vị trí (Role) <span style={{ color: '#dc2626' }}>*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="VD: Backend Developer Intern"
                    style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Công ty <span style={{ color: '#dc2626' }}>*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="VD: ABC Tech Solutions"
                    style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Thời gian <span style={{ color: '#dc2626' }}>*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    placeholder="VD: 06/2025 – 09/2025"
                    style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Địa điểm</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="VD: Ho Chi Minh City"
                    style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', lineHeight: 1.2, fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>
                  Mô tả công việc / thành tích
                  <FieldHint text="Mỗi lần xuống dòng sẽ hiển thị thành 1 gạch đầu dòng." />
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={'Phát triển RESTful API bằng Java Spring Boot...\nTối ưu truy vấn SQL Server giảm 30% thời gian phản hồi...'}
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none', lineHeight: 1.5 }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', lineHeight: 1.2, fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>
                  Công nghệ sử dụng
                  <FieldHint text="Phân cách các công nghệ bằng dấu phẩy (,) hoặc dấu chấm tròn (•)." />
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="VD: Java, Spring Boot, SQL Server, Docker"
                  style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Thứ tự sắp xếp</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', color: '#0f172a', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', paddingTop: '1.25rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>Hiển thị trên website</span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                <button type="button" onClick={() => setModalOpen(false)} style={{ backgroundColor: '#f8fafc', color: '#64748b', border: '1px solid #cbd5e1', padding: '0.625rem 1.25rem', borderRadius: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
                  Hủy bỏ
                </button>
                <button type="submit" style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '0.625rem 1.25rem', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}>
                  Lưu Kinh nghiệm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

