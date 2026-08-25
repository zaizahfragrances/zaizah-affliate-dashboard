import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../api';
import { Loader2, User, Lock, Moon, Sun } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function AccountSettings() {
  const { isDark, toggleDark, showToast } = useApp();
  const { user, refreshUser } = useAuth();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';
  const inputStyle: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 10, border: `1.5px solid ${border}`, background: isDark ? '#0d1c38' : '#faf8f4', color: text, fontSize: 13, outline: 'none', boxSizing: 'border-box' };

  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.affiliate?.phone ?? '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  async function saveProfile() {
    setSaving(true);
    try {
      await profileApi.update({ name: profile.name, phone: profile.phone });
      await refreshUser();
      showToast('Profile updated!');
    } catch (err: any) {
      showToast(err.response?.data?.message ?? 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function changePassword() {
    if (passwords.newPassword !== passwords.confirmPassword) { showToast('Passwords do not match', 'error'); return; }
    if (passwords.newPassword.length < 8) { showToast('Password must be at least 8 characters', 'error'); return; }
    setChangingPw(true);
    try {
      await profileApi.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      showToast('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      showToast(err.response?.data?.message ?? 'Password change failed', 'error');
    } finally {
      setChangingPw(false);
    }
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Account Settings</h1>

      {/* Profile */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '24px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={16} color={GOLD} />
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Profile Information</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Full Name</label>
            <input style={inputStyle} value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Email</label>
            <input style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }} value={profile.email} readOnly />
            <p style={{ color: muted, fontSize: 11, marginTop: 4, marginBottom: 0 }}>Email cannot be changed</p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Phone Number</label>
            <input style={inputStyle} value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+258 84 123 4567" />
            <p style={{ color: muted, fontSize: 11, marginTop: 4, marginBottom: 0 }}>Used to verify your account and reach you about payouts</p>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Referral Code</label>
            <input style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed', fontFamily: 'monospace' }} value={user?.affiliate?.referralCode ?? ''} readOnly />
          </div>
        </div>
        <button onClick={saveProfile} disabled={saving}
          style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: saving ? 0.7 : 1 }}>
          {saving && <Loader2 size={15} className="animate-spin" />}
          Save Changes
        </button>
      </div>

      {/* Password */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '24px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={16} color={GOLD} />
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Change Password</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { key: 'currentPassword', label: 'Current Password' },
            { key: 'newPassword', label: 'New Password' },
            { key: 'confirmPassword', label: 'Confirm New Password' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>{f.label}</label>
              <input type="password" style={inputStyle}
                value={(passwords as any)[f.key]}
                onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))} />
            </div>
          ))}
        </div>
        <button onClick={changePassword} disabled={changingPw}
          style={{ width: '100%', padding: '13px', borderRadius: 12, border: `1.5px solid ${border}`, background: 'transparent', color: text, fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: changingPw ? 0.7 : 1 }}>
          {changingPw && <Loader2 size={15} className="animate-spin" />}
          Update Password
        </button>
      </div>

      {/* Appearance */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 24px', boxShadow: shadow }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isDark ? <Moon size={18} color={GOLD} /> : <Sun size={18} color={GOLD} />}
            <div>
              <p style={{ color: text, fontSize: 14, fontWeight: 600, margin: 0 }}>Appearance</p>
              <p style={{ color: muted, fontSize: 12, margin: '2px 0 0' }}>{isDark ? 'Dark mode' : 'Light mode'}</p>
            </div>
          </div>
          <button onClick={toggleDark}
            style={{ position: 'relative', width: 44, height: 24, borderRadius: 12, border: 'none', background: isDark ? GOLD : border, cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 }}>
            <div style={{ position: 'absolute', top: 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', left: isDark ? 22 : 2, boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
          </button>
        </div>
      </div>
    </div>
  );
}
