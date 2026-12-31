'use client';

import React, { useState } from 'react';
import { changeAdminPassword } from '@/lib/adminApi';
import { useAdminFeedback } from '@/context/AdminToastContext';
import FieldHint from '@/components/admin/FieldHint';
import { Lock, ShieldCheck } from 'lucide-react';

const labelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  height: '20px',
  lineHeight: 1.2,
  fontSize: '0.875rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '0.375rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  backgroundColor: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: '0.5rem',
  padding: '0.625rem 0.875rem',
  color: '#0f172a',
  outline: 'none',
};

export default function AdminSecurityPage() {
  const { toast } = useAdminFeedback();
  const [changingPwd, setChangingPwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.new_password.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (pwdForm.new_password !== pwdForm.confirm_password) {
      toast.error('Mật khẩu xác nhận không khớp.');
      return;
    }
    setChangingPwd(true);
    try {
      await changeAdminPassword(pwdForm.old_password, pwdForm.new_password);
      setPwdForm({ old_password: '', new_password: '', confirm_password: '' });
      toast.success('Đã đổi mật khẩu thành công!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đổi mật khẩu thất bại';
      toast.error(msg);
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
          Bảo mật Tài khoản
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>
          Thay đổi mật khẩu đăng nhập vào trang quản trị portfolio.
        </p>
      </div>

      <form
        onSubmit={handleChangePassword}
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '0.75rem',
          padding: '1.75rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1.25rem',
            borderBottom: '1px solid #f1f5f9',
            paddingBottom: '0.75rem',
          }}
        >
          <ShieldCheck size={20} color="#2563eb" />
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Đổi mật khẩu Admin
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <label style={labelStyle}>
              Mật khẩu hiện tại&nbsp;<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              type="password"
              required
              value={pwdForm.old_password}
              onChange={(e) => setPwdForm({ ...pwdForm, old_password: e.target.value })}
              placeholder="Nhập mật khẩu hiện tại"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>
              Mật khẩu mới&nbsp;<span style={{ color: '#dc2626' }}>*</span>
              <FieldHint text="Tối thiểu 6 ký tự." />
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.new_password}
              onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })}
              placeholder="Nhập mật khẩu mới"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>
              Xác nhận mật khẩu mới&nbsp;<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.confirm_password}
              onChange={(e) => setPwdForm({ ...pwdForm, confirm_password: e.target.value })}
              placeholder="Nhập lại mật khẩu mới"
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            disabled={changingPwd}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              padding: '0.75rem 1.75rem',
              borderRadius: '0.5rem',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: changingPwd ? 'not-allowed' : 'pointer',
              opacity: changingPwd ? 0.75 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.25)',
            }}
          >
            <Lock size={16} />
            <span>{changingPwd ? 'Đang cập nhật...' : 'Đổi mật khẩu'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

