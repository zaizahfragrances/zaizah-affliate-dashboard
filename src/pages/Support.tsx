import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supportApi } from '../api';
import { Loader2, MessageCircle, Mail, HelpCircle, ChevronDown } from 'lucide-react';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const FAQS = [
  { q: 'When do I get paid?', a: 'Commissions are approved within 14 days of order delivery. You can request a payout once your balance reaches MT 1,000.' },
  { q: 'How does the tier system work?', a: 'You start at Prestige Elite (10%). Reach MT 40,000 in monthly sales for Silver (15%), MT 70,000 for Gold (20%).' },
  { q: 'What happens if an order is returned?', a: 'If an order is returned, the commission is clawed back. Returned orders are removed from your sales total.' },
  { q: 'How do Zaizah Coins work?', a: 'You earn coins for various activities. Redeem your balance for cash added to your payout balance.' },
  { q: 'Can I refer other affiliates?', a: 'Yes! Share your referral link and when someone signs up as an affiliate, they become your sub-affiliate and you earn a 5% recruiter bonus on their sales.' },
];

export default function Support() {
  const { isDark, showToast } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [form, setForm] = useState({ subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const isMobile = useIsMobile();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';
  const inputStyle: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 10, border: `1.5px solid ${border}`, background: isDark ? '#0d1c38' : '#faf8f4', color: text, fontSize: 13, outline: 'none', boxSizing: 'border-box' };

  async function sendTicket() {
    if (!form.subject || !form.message) return;
    setSending(true);
    try {
      await supportApi.createTicket(form);
      showToast("Support ticket submitted! We'll reply within 24 hours.");
      setForm({ subject: '', message: '' });
    } catch {
      showToast('Failed to submit ticket', 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Support</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>We are here to help</p>
      </div>

      {/* Contact options */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
        {[
          { icon: <Mail size={18} color={GOLD} />, label: 'Email', value: 'affiliates@zaizah.com' },
          { icon: <MessageCircle size={18} color={GOLD} />, label: 'WhatsApp', value: '+258 84 123 4567' },
        ].map(c => (
          <div key={c.label} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '18px 20px', boxShadow: shadow, display: 'flex', alignItems: 'center', gap: 12 }}>
            {c.icon}
            <div>
              <p style={{ color: muted, fontSize: 11, margin: 0, fontWeight: 600, textTransform: 'uppercase' }}>{c.label}</p>
              <p style={{ color: text, fontSize: 13, fontWeight: 500, margin: '2px 0 0' }}>{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Submit ticket */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '24px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageCircle size={16} color={GOLD} />
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Submit a Ticket</h2>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Subject</label>
          <input style={inputStyle} value={form.subject}
            onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
            placeholder="e.g. Commission not credited" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Message</label>
          <textarea style={{ ...inputStyle, resize: 'none' }} rows={4} value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            placeholder="Describe your issue in detail..." />
        </div>
        <button onClick={sendTicket} disabled={sending || !form.subject || !form.message}
          style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: (sending || !form.subject || !form.message) ? 0.6 : 1 }}>
          {sending && <Loader2 size={15} className="animate-spin" />}
          Submit Ticket
        </button>
      </div>

      {/* FAQ */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <HelpCircle size={16} color={GOLD} />
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Frequently Asked Questions</h2>
        </div>
        {FAQS.map((faq, i) => (
          <div key={i} style={{ borderBottom: i < FAQS.length - 1 ? `1px solid ${border}` : 'none' }}>
            <button
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
              <span style={{ color: text, fontSize: 14, fontWeight: 600 }}>{faq.q}</span>
              <ChevronDown size={16} color={muted} style={{ transform: openFaq === i ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
            </button>
            {openFaq === i && (
              <div style={{ padding: '0 20px 16px' }}>
                <p style={{ color: muted, fontSize: 13, margin: 0, lineHeight: 1.7 }}>{faq.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
