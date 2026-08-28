import { useState, FormEvent } from 'react';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { Loader2, Check, Eye, EyeOff, ChevronDown } from 'lucide-react';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const BLUE = '#1a56db';
const GRAY_BG = '#f4f5f7';
const BORDER = '#d1d5db';
const LABEL_COLOR = '#374151';
const MUTED = '#6b7280';

/* ── Floating label input ── */
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label style={{ fontSize: 13, color: LABEL_COLOR, fontWeight: 500 }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const iStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', borderRadius: 6,
  border: `1px solid ${BORDER}`, background: '#fff',
  fontSize: 14, color: '#111827', outline: 'none',
  boxSizing: 'border-box', transition: 'border 0.15s',
};
function focusIn(e: React.FocusEvent<any>) { e.currentTarget.style.borderColor = BLUE; }
function focusOut(e: React.FocusEvent<any>) { e.currentTarget.style.borderColor = BORDER; }

/* ── Step indicator ── */
const STEP_LABELS = ['Account\nDetails', 'User\nDetails', 'Additional\nQuestions', 'User\nAgreements'];

function Steps({ current }: { current: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', marginBottom: 32, gap: 0 }}>
      {STEP_LABELS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 80 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: done ? BLUE : active ? BLUE : '#e5e7eb',
                color: done || active ? '#fff' : '#9ca3af',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700,
              }}>
                {done ? <Check size={16} /> : i + 1}
              </div>
              <span style={{
                fontSize: 11, fontWeight: active ? 700 : 500,
                color: active ? NAVY : done ? BLUE : '#9ca3af',
                textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.3,
              }}>{label}</span>
            </div>
            {i < 3 && (
              <div style={{
                height: 2, width: 60, background: done ? BLUE : '#e5e7eb',
                marginTop: 17, flexShrink: 0,
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── Password strength ── */
function pwStrength(pw: string) {
  let score = 0;
  const checks = {
    length: pw.length >= 8 && pw.length <= 16,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    numOrSpecial: /[0-9!@#$%^&*]/.test(pw),
  };
  Object.values(checks).forEach(v => { if (v) score++; });
  const label = score <= 1 ? 'Poor' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  const color = score <= 1 ? '#ef4444' : score === 2 ? '#f59e0b' : score === 3 ? '#3b82f6' : '#10b981';
  return { score, label, color, checks };
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const { label, color, checks } = pwStrength(password);
  const items = [
    { key: 'length', text: 'Between 8 and 16 characters', ok: checks.length },
    { key: 'upper', text: 'At least one upper case letter', ok: checks.upper },
    { key: 'lower', text: 'At least one lower case letter', ok: checks.lower },
    { key: 'numOrSpecial', text: 'Either a number or a special character', ok: checks.numOrSpecial },
  ];
  return (
    <div style={{ marginTop: 8 }}>
      <p style={{ fontSize: 13, color: MUTED, margin: '0 0 6px' }}>
        Password Strength: <strong style={{ color }}>{label}</strong>
      </p>
      {items.map(item => (
        <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 18, height: 18, borderRadius: '50%', background: item.ok ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {item.ok ? <Check size={10} color="#fff" /> : <span style={{ color: '#fff', fontSize: 10, fontWeight: 700 }}>!</span>}
          </div>
          <span style={{ fontSize: 12, color: item.ok ? '#374151' : MUTED }}>{item.text}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Select wrapper ── */
function SelectField({ value, onChange, children, required }: { value: string; onChange: (v: string) => void; children: React.ReactNode; required?: boolean }) {
  return (
    <div style={{ position: 'relative' }}>
      <select required={required} value={value} onChange={e => onChange(e.target.value)}
        onFocus={focusIn} onBlur={focusOut}
        style={{ ...iStyle, appearance: 'none', paddingRight: 36, cursor: 'pointer' }}>
        {children}
      </select>
      <ChevronDown size={16} color={MUTED} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
    </div>
  );
}

/* ─────────────────────────────────────────
   STEP 1 — Account Details
   Company/Name, Website, Address, Country, State, Zip, Phone, Cookie consent
──────────────────────────────────────────*/
function Step1({ form, set, onNext }: any) {
  const [cookie, setCookie] = useState(false);
  const isMobile = useIsMobile();
  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); if (!cookie) return; onNext(); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ fontSize: 12, color: BLUE, margin: 0 }}>Apply to our network by submitting your information below. * = required field</p>

      <Field label="Company / Name" required>
        <input required style={iStyle} value={form.company} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('company', e.target.value)} />
      </Field>

      <Field label="Website">
        <input style={iStyle} placeholder="https://" value={form.websiteUrl} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('websiteUrl', e.target.value)} />
      </Field>

      <Field label="Address 1" required>
        <input required style={iStyle} value={form.address1} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('address1', e.target.value)} />
      </Field>

      <Field label="Address 2">
        <input style={iStyle} value={form.address2} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('address2', e.target.value)} />
      </Field>

      <Field label="City" required>
        <input required style={iStyle} value={form.city} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('city', e.target.value)} />
      </Field>

      <Field label="Country" required>
        <SelectField required value={form.country} onChange={v => set('country', v)}>
          <option value="MZ">Mozambique</option>
          <option value="ZA">South Africa</option>
          <option value="PT">Portugal</option>
          <option value="GB">United Kingdom</option>
          <option value="US">United States</option>
          <option value="AE">United Arab Emirates</option>
          <option value="OTHER">Other</option>
        </SelectField>
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
        <Field label="State" required>
          <input required style={iStyle} value={form.state} onFocus={focusIn} onBlur={focusOut}
            onChange={e => set('state', e.target.value)} />
        </Field>
        <Field label="Zipcode" required>
          <input required style={iStyle} value={form.zipcode} onFocus={focusIn} onBlur={focusOut}
            onChange={e => set('zipcode', e.target.value)} />
        </Field>
      </div>

      <Field label="Phone" required>
        <input required style={iStyle} placeholder="+258 84 000 0000" value={form.phone} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('phone', e.target.value)} />
      </Field>

      {/* Cookie consent */}
      <div style={{ marginTop: 4 }}>
        <div style={{ fontSize: 13, color: LABEL_COLOR, fontWeight: 500, marginBottom: 8 }}>
          Cookie Consent<span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }} onClick={() => setCookie(c => !c)}>
          <div style={{ width: 16, height: 16, borderRadius: 3, border: `1.5px solid ${cookie ? BLUE : BORDER}`, background: cookie ? BLUE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
            {cookie && <Check size={10} color="#fff" />}
          </div>
          <span style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>
            This website relies on the use of cookies to store information on your computer. I acknowledge and accept the use of cookies.
          </span>
        </div>
      </div>

      <button type="submit" disabled={!cookie}
        style={{ marginTop: 8, padding: '11px', borderRadius: 6, border: 'none', background: cookie ? BLUE : '#9ca3af', color: '#fff', fontSize: 14, fontWeight: 600, cursor: cookie ? 'pointer' : 'not-allowed', width: '100%' }}>
        Next
      </button>
    </form>
  );
}

/* ─────────────────────────────────────────
   STEP 2 — User Details
   First Name, Last Name, Title, Email, Password (strength), Confirm Password
──────────────────────────────────────────*/
function Step2({ form, set, onNext, onBack }: any) {
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const isMobile = useIsMobile();

  function handleNext() {
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    const { checks } = pwStrength(form.password);
    if (!checks.length) { setError('Password must be 8-16 characters.'); return; }
    setError('');
    onNext();
  }

  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleNext(); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ fontSize: 12, color: BLUE, margin: 0 }}>Apply to our network by submitting your information below. * = required field</p>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
        <Field label="First Name" required>
          <input required style={iStyle} value={form.firstName} onFocus={focusIn} onBlur={focusOut}
            onChange={e => set('firstName', e.target.value)} />
        </Field>
        <Field label="Last Name" required>
          <input required style={iStyle} value={form.lastName} onFocus={focusIn} onBlur={focusOut}
            onChange={e => set('lastName', e.target.value)} />
        </Field>
      </div>

      <Field label="Title" required>
        <input required style={iStyle} placeholder="e.g. Content Creator, Blogger" value={form.title} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('title', e.target.value)} />
      </Field>

      <Field label="E-mail Address" required>
        <input type="email" required style={iStyle} value={form.email} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('email', e.target.value)} />
      </Field>

      <Field label="Password" required>
        <div style={{ position: 'relative' }}>
          <input type={showPw ? 'text' : 'password'} required
            style={{ ...iStyle, paddingRight: 40 }} value={form.password} onFocus={focusIn} onBlur={focusOut}
            onChange={e => set('password', e.target.value)} />
          <button type="button" onClick={() => setShowPw(v => !v)}
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, display: 'flex' }}>
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <PasswordStrength password={form.password} />
      </Field>

      <Field label="Confirm Password" required>
        <div style={{ position: 'relative' }}>
          <input type={showConfirm ? 'text' : 'password'} required
            style={{ ...iStyle, paddingRight: 40 }} value={form.confirmPassword} onFocus={focusIn} onBlur={focusOut}
            onChange={e => set('confirmPassword', e.target.value)} />
          <button type="button" onClick={() => setShowConfirm(v => !v)}
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, display: 'flex' }}>
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </Field>

      {error && <p style={{ color: '#ef4444', fontSize: 12, margin: 0 }}>{error}</p>}

      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button type="button" onClick={onBack}
          style={{ padding: '10px 24px', borderRadius: 6, border: `1px solid ${BORDER}`, background: '#e5e7eb', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          Previous
        </button>
        <button type="submit"
          style={{ flex: 1, padding: '10px', borderRadius: 6, border: 'none', background: BLUE, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          Next
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────
   STEP 3 — Additional Questions
──────────────────────────────────────────*/
function Step3({ form, set, onNext, onBack }: any) {
  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); onNext(); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ fontSize: 12, color: BLUE, margin: 0 }}>Apply to our network by submitting your information below. * = required field</p>

      <Field label="URL of website/channel you intend to promote our product(s) on" required>
        <textarea required rows={3} style={{ ...iStyle, resize: 'vertical' as any }}
          value={form.promotionUrl} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('promotionUrl', e.target.value)} />
      </Field>

      <Field label="Do you plan to drive popup/popunder traffic?" required>
        <SelectField required value={form.popupTraffic} onChange={v => set('popupTraffic', v)}>
          <option value="">Select...</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </SelectField>
      </Field>

      <Field label="Do you plan to drive traffic to your site(s) through PPC/paid advertising?" required>
        <SelectField required value={form.paidAds} onChange={v => set('paidAds', v)}>
          <option value="">Select...</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </SelectField>
      </Field>

      <Field label="Preferred payout method" required>
        <SelectField required value={form.payoutMethod} onChange={v => set('payoutMethod', v)}>
          <option value="">Select...</option>
          <option value="MPESA">M-Pesa</option>
          <option value="EMOLA">e-Mola</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
          <option value="PAYPAL">PayPal</option>
        </SelectField>
      </Field>

      <Field label="Enter your account number or PayPal address" required>
        <textarea required rows={2} style={{ ...iStyle, resize: 'vertical' as any }}
          placeholder="e.g. +258 84 123 4567 or you@paypal.com"
          value={form.accountDetail} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('accountDetail', e.target.value)} />
      </Field>

      <Field label="Which product(s) are you going to promote?" required>
        <SelectField required value={form.niche} onChange={v => set('niche', v)}>
          <option value="">Select...</option>
          <option value="Fragrance">Fragrances</option>
          <option value="Beauty">Beauty & Skincare</option>
          <option value="Fashion">Fashion</option>
          <option value="Lifestyle">Lifestyle</option>
          <option value="Luxury">Luxury Goods</option>
          <option value="All">All Products</option>
        </SelectField>
      </Field>

      <Field label="How do you intend to promote our product(s)?" required>
        <textarea required rows={3} style={{ ...iStyle, resize: 'vertical' as any }}
          placeholder="Describe your promotion strategy..."
          value={form.motivation} onFocus={focusIn} onBlur={focusOut}
          onChange={e => set('motivation', e.target.value)} />
      </Field>

      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button type="button" onClick={onBack}
          style={{ padding: '10px 24px', borderRadius: 6, border: `1px solid ${BORDER}`, background: '#e5e7eb', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          Previous
        </button>
        <button type="submit"
          style={{ flex: 1, padding: '10px', borderRadius: 6, border: 'none', background: BLUE, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          Next
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────
   STEP 4 — User Agreements
──────────────────────────────────────────*/
const PRIVACY_POLICY = `Effective Date: 29/08/2026

Thank you for visiting the Zaizah Affiliate Program website. The Zaizah entity which you are contracting with under the Affiliate Program Terms ("Zaizah", "we", "us") is committed to protecting the privacy of your personally identifiable information. We provide this privacy policy ("Privacy Policy") in order to explain our online information practices and the choices you can make about the way your information is used at this site.

We collect information from you in several ways:

1. Information You Provide: When you register for the affiliate program, we collect your name, email address, phone number, website URL, payment information, and other details required for the application.

2. Automatically Collected Information: We automatically receive and record information from your browser when you visit our site, including your IP address, browser type, the pages you visit, and referring URLs.

3. Cookies: We use cookies to store session information so you don't have to re-enter it on subsequent visits. You may configure your browser to reject cookies, but this may limit your ability to use some features of our site.

4. Use of Information: We use collected information to process your affiliate application, manage your account, calculate and process commissions, communicate important updates, and improve our services.

5. Data Sharing: We do not sell your personal information to third parties. We may share information with service providers who assist in our operations, subject to confidentiality agreements.

6. Data Retention: We retain your personal data for as long as your affiliate account is active or as required by law.

7. Your Rights: You have the right to access, correct, or delete your personal information. Contact us at affiliates@zaizah.com for any privacy-related requests.

By participating in the Zaizah Affiliate Program, you agree to the collection and use of information as described in this Privacy Policy.`;

function Step4({ form, loading, error, onBack, onSubmit }: any) {
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeFraud, setAgreeFraud] = useState(false);
  const canSubmit = agreePrivacy && agreeTerms && agreeFraud;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h3 style={{ color: NAVY, fontSize: 17, fontWeight: 700, margin: 0 }}>Privacy Policy</h3>

      {/* Scrollable policy box */}
      <div style={{ border: `1px solid ${BORDER}`, borderRadius: 6, padding: '14px 16px', height: 200, overflowY: 'auto', background: '#fff', fontSize: 12, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
        {PRIVACY_POLICY}
      </div>

      {/* Checkboxes */}
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
        <input type="checkbox" checked={agreePrivacy} onChange={e => setAgreePrivacy(e.target.checked)}
          style={{ marginTop: 2, accentColor: BLUE, width: 14, height: 14, cursor: 'pointer', flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: LABEL_COLOR }}>I have read and agree to the privacy policy</span>
      </label>

      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
        <input type="checkbox" checked={agreeTerms} onChange={e => setAgreeTerms(e.target.checked)}
          style={{ marginTop: 2, accentColor: BLUE, width: 14, height: 14, cursor: 'pointer', flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: LABEL_COLOR }}>I agree to the Terms and Conditions of the Zaizah Affiliate Program</span>
      </label>

      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
        <input type="checkbox" checked={agreeFraud} onChange={e => setAgreeFraud(e.target.checked)}
          style={{ marginTop: 2, accentColor: BLUE, width: 14, height: 14, cursor: 'pointer', flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: '#2563eb', lineHeight: 1.5 }}>
          I hereby consent and allow the use of my and/or my company's information, including sharing with a third party, to assess, detect, prevent or otherwise enable detection and prevention of malicious, invalid or unlawful activity and/or general fraud prevention.
        </span>
      </label>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button type="button" onClick={onBack}
          style={{ padding: '10px 24px', borderRadius: 6, border: `1px solid ${BORDER}`, background: '#e5e7eb', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          Previous
        </button>
        <button onClick={onSubmit} disabled={!canSubmit || loading}
          style={{ flex: 1, padding: '10px', borderRadius: 6, border: 'none', background: canSubmit ? BLUE : '#9ca3af', color: '#fff', fontSize: 14, fontWeight: 600, cursor: canSubmit ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {loading && <Loader2 size={15} className="animate-spin" />}
          Sign Up
        </button>
      </div>
    </div>
  );
}

/* ── SUCCESS ── */
function Success({ name }: { name: string }) {
  return (
    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '16px 0' }}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#dcfce7', border: '2px solid #86efac', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Check size={34} color="#16a34a" />
      </div>
      <div>
        <h3 style={{ color: NAVY, fontSize: 22, fontWeight: 800, margin: 0 }}>Application Submitted, {name}!</h3>
        <p style={{ color: MUTED, fontSize: 14, marginTop: 8, lineHeight: 1.6 }}>
          Your affiliate application has been received.<br />We will review it within 24–48 hours.
        </p>
      </div>
      <div style={{ width: '100%', borderRadius: 10, border: `1px solid ${BORDER}`, overflow: 'hidden', textAlign: 'left' }}>
        {[
          { icon: '📧', title: 'Check your email', desc: 'A confirmation has been sent to your inbox' },
          { icon: '⏱', title: 'Review in progress', desc: 'Applications reviewed within 24-48 hours' },
          { icon: '🎉', title: 'Dashboard access', desc: "You'll get full access as soon as your application is approved" },
        ].map((item, i) => (
          <div key={item.title} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 18px', background: i % 2 === 0 ? GRAY_BG : '#fff', borderBottom: i < 2 ? `1px solid ${BORDER}` : 'none' }}>
            <span style={{ fontSize: 22 }}>{item.icon}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: NAVY }}>{item.title}</div>
              <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── LEFT PANEL ── */
function LeftPanel() {
  const isMobile = useIsMobile();
  if (isMobile) return null;
  return (
    <div style={{ width: 400, flexShrink: 0, height: '100%', background: NAVY, display: 'flex', flexDirection: 'column', padding: '48px 40px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: `${GOLD}15`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: -40, right: -60, width: 200, height: 200, borderRadius: '50%', background: `${GOLD}08`, pointerEvents: 'none' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative', zIndex: 1 }}>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>Z</span>
        </div>
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 17, lineHeight: 1.2 }}>Zaizah</div>
          <div style={{ color: `${GOLD}88`, fontSize: 12 }}>Zaizah Prestige Club</div>
        </div>
      </div>

      <div style={{ marginTop: 'auto', marginBottom: 40, position: 'relative', zIndex: 1 }}>
        <h2 style={{ color: '#fff', fontSize: 30, fontWeight: 800, lineHeight: 1.25, margin: '0 0 12px' }}>
          Turn your audience<br />
          <span style={{ color: GOLD }}>into income.</span>
        </h2>
        <p style={{ color: '#8aa4be', fontSize: 13, lineHeight: 1.7, margin: '0 0 28px' }}>
          Mozambique's premier fragrance affiliate program.<br />Earn up to 20% on every sale.
        </p>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#3d5a7a', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>Commission Tiers</div>
          {[
            { tier: 'Prestige Elite', rate: '10%', req: 'Starting tier', color: GOLD },
            { tier: 'Silver', rate: '15%', req: 'MT 40K+ monthly', color: '#94a3b8' },
            { tier: 'Gold', rate: '20%', req: 'MT 70K+ monthly', color: '#eab308' },
          ].map(t => (
            <div key={t.tier} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: t.color }} />
                <span style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>{t.tier}</span>
              </div>
              <div>
                <span style={{ color: t.color, fontWeight: 700, fontSize: 13 }}>{t.rate}</span>
                <span style={{ color: '#3d5a7a', fontSize: 11, marginLeft: 8 }}>{t.req}</span>
              </div>
            </div>
          ))}
        </div>

        {['Fast application review', 'Real-time earnings dashboard', 'Payout via M-Pesa, e-Mola, Bank Transfer', 'Dedicated affiliate manager'].map(p => (
          <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
            <div style={{ width: 17, height: 17, borderRadius: '50%', background: `${GOLD}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Check size={9} color={GOLD} />
            </div>
            <span style={{ color: '#7a9cbd', fontSize: 12 }}>{p}</span>
          </div>
        ))}
      </div>

      <p style={{ color: '#2d4a6a', fontSize: 11, position: 'relative', zIndex: 1, margin: 0 }}>© {new Date().getFullYear()} Zaizah Fragrances · All rights reserved</p>
    </div>
  );
}

/* ── MAIN ── */
export default function Register({ onLogin }: { onLogin: () => void }) {
  const { login } = useAuth();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setFormState] = useState({
    // Step 1
    company: '', websiteUrl: '', address1: '', address2: '', city: '',
    country: 'MZ', state: '', zipcode: '', phone: '',
    // Step 2
    firstName: '', lastName: '', title: '', email: '', password: '', confirmPassword: '',
    // Step 3
    promotionUrl: '', popupTraffic: '', paidAds: '', payoutMethod: '',
    accountDetail: '', niche: '', motivation: '',
    // misc
    referralCode: '',
  });

  function set(field: string, value: string) { setFormState(f => ({ ...f, [field]: value })); }

  async function submit() {
    setLoading(true);
    setError('');
    try {
      const name = `${form.firstName} ${form.lastName}`.trim();
      await authApi.register({
        name, email: form.email, password: form.password,
        phone: form.phone, country: form.country,
        referralCode: form.referralCode || undefined,
        motivation: form.motivation || undefined,
        companyName: form.company || undefined,
        websiteUrl: form.websiteUrl || undefined,
        payoutMethod: form.payoutMethod || undefined,
        accountDetail: form.accountDetail || undefined,
        additionalDetails: {
          address1: form.address1,
          address2: form.address2 || undefined,
          city: form.city,
          state: form.state,
          zipcode: form.zipcode,
          promotionUrl: form.promotionUrl,
          popupTraffic: form.popupTraffic,
          paidAds: form.paidAds,
          niche: form.niche,
        },
      });
      setDone(true);
      setTimeout(() => login(form.email, form.password).catch(() => {}), 2000);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const titles: Record<number, string> = {
    0: 'Partner Sign Up',
    1: 'Partner Sign Up',
    2: 'Partner Sign Up',
    3: 'Partner Sign Up',
  };

  const isMobile = useIsMobile();
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: GRAY_BG }}>
      <LeftPanel />

      {/* Right scrollable panel */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', background: '#fff' }}>
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: isMobile ? '16px 16px 0' : '20px 40px 0' }}>
          <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
            Have an account?{' '}
            <button onClick={onLogin} style={{ background: 'none', border: 'none', color: BLUE, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Sign in</button>
          </p>
        </div>

        {/* Form container */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: isMobile ? '20px 16px 32px' : '24px 40px 48px' }}>
          <div style={{ width: '100%', maxWidth: 520 }}>
            {!done ? (
              <>
                <h1 style={{ color: NAVY, fontSize: 22, fontWeight: 700, margin: '0 0 28px', textAlign: 'center' }}>{titles[step]}</h1>
                <Steps current={step} />
                {step === 0 && <Step1 form={form} set={set} onNext={() => setStep(1)} />}
                {step === 1 && <Step2 form={form} set={set} onNext={() => setStep(2)} onBack={() => setStep(0)} />}
                {step === 2 && <Step3 form={form} set={set} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
                {step === 3 && <Step4 form={form} loading={loading} error={error} onBack={() => setStep(2)} onSubmit={submit} />}
              </>
            ) : (
              <Success name={form.firstName} />
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '16px', textAlign: 'center', borderTop: `1px solid ${BORDER}` }}>
          <p style={{ fontSize: 12, color: MUTED, margin: '0 0 4px' }}>You must have cookies enabled to use this site.</p>
          <p style={{ margin: 0 }}>
            <a href="#" style={{ fontSize: 12, color: BLUE, marginRight: 16 }}>View our Privacy Policy</a>
            <a href="#" style={{ fontSize: 12, color: BLUE }}>Email Support</a>
          </p>
        </div>
      </div>
    </div>
  );
}
