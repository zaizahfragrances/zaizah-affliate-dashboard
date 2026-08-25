import { useEffect, useState } from 'react';
import { payoutsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { CreditCard, Loader2, X } from 'lucide-react';
import ScrollTable from '../components/ScrollTable';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b', PROCESSING: '#3b82f6', COMPLETED: '#10b981', REJECTED: '#ef4444', FAILED: '#6b7280',
};
const METHOD_LABELS: Record<string, string> = {
  MPESA: 'M-Pesa', EMOLA: 'e-Mola', BANK_TRANSFER: 'Bank Transfer', PAYPAL: 'PayPal',
};
const METHODS = ['MPESA', 'EMOLA', 'BANK_TRANSFER', 'PAYPAL'];

export default function Payouts() {
  const { user } = useAuth();
  const { isDark, showToast } = useApp();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ amount: '', method: 'MPESA', accountDetail: '' });
  const [submitting, setSubmitting] = useState(false);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';
  const inputStyle: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 10, border: `1.5px solid ${border}`, background: isDark ? '#0d1c38' : '#faf8f4', color: text, fontSize: 13, outline: 'none', boxSizing: 'border-box' };

  const balance = user?.affiliate?.unpaidBalance ?? 0;

  function load() {
    payoutsApi.getMy().then(d => setPayouts(d.data)).catch(() => {}).finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  async function submit() {
    if (!form.amount || !form.accountDetail) return;
    setSubmitting(true);
    try {
      await payoutsApi.request({ amount: parseFloat(form.amount), method: form.method, accountDetail: form.accountDetail });
      showToast('Payout request submitted!');
      setModal(false);
      setForm({ amount: '', method: 'MPESA', accountDetail: '' });
      load();
    } catch (err: any) {
      showToast(err.response?.data?.message ?? 'Failed to request payout', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Payouts</h1>
          <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Request and track your earnings</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: NAVY, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
          Request Payout
        </button>
      </div>

      {/* Balance card */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '24px', boxShadow: shadow }}>
        <p style={{ color: muted, fontSize: 12, margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Available Balance</p>
        <p style={{ color: GOLD, fontSize: 36, fontWeight: 800, margin: '8px 0 4px', letterSpacing: '-1px' }}>MT {balance.toLocaleString()}</p>
        <p style={{ color: muted, fontSize: 12, margin: 0 }}>Minimum payout: MT 1,000</p>
      </div>

      {/* History table */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Payout History</h2>
        </div>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : payouts.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 120, gap: 8 }}>
            <CreditCard size={28} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No payouts yet</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['Amount', 'Method', 'Account', 'Status', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payouts.map(p => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: GOLD }}>MT {p.amount?.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', color: text }}>{METHOD_LABELS[p.method] ?? p.method?.replace(/_/g, ' ')}</td>
                  <td style={{ padding: '12px 16px', color: muted, fontSize: 12 }}>{p.accountDetail}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${STATUS_COLORS[p.status] ?? '#888'}20`, color: STATUS_COLORS[p.status] ?? '#888' }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </ScrollTable>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 20 }}>
          <div style={{ background: card, borderRadius: 20, border: `1px solid ${border}`, padding: 28, width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ color: text, fontSize: 17, fontWeight: 700, margin: 0 }}>Request Payout</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, display: 'flex' }}><X size={18} /></button>
            </div>
            <div style={{ background: `${GOLD}12`, borderRadius: 10, padding: '10px 14px' }}>
              <p style={{ color: muted, fontSize: 12, margin: 0 }}>Available Balance</p>
              <p style={{ color: GOLD, fontSize: 20, fontWeight: 800, margin: '2px 0 0' }}>MT {balance.toLocaleString()}</p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Amount (MT)</label>
              <input type="number" style={inputStyle} value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder={`Max: ${balance.toLocaleString()}`} max={balance} min={1000} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Payment Method</label>
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))}>
                {METHODS.map(m => <option key={m} value={m}>{METHOD_LABELS[m] ?? m}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Account / Number</label>
              <input style={inputStyle} value={form.accountDetail} onChange={e => setForm(f => ({ ...f, accountDetail: e.target.value }))} placeholder="e.g. +258 84 123 4567" />
            </div>
            <button onClick={submit} disabled={submitting}
              style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: NAVY, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: submitting ? 0.7 : 1 }}>
              {submitting && <Loader2 size={15} className="animate-spin" />}
              Submit Request
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
