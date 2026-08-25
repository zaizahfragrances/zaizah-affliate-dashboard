import { useEffect, useState } from 'react';
import { coinsApi } from '../api';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Coins, Loader2, X } from 'lucide-react';
import ScrollTable from '../components/ScrollTable';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const TYPE_COLORS: Record<string, string> = {
  EARNED: '#10b981', REDEEMED: '#3b82f6', EXPIRED: '#6b7280',
  GRANTED: GOLD, ADJUSTED: '#8b5cf6',
};

export default function ZaizahCoins() {
  const { isDark, showToast } = useApp();
  const { user, refreshUser } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';
  const inputStyle: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 10, border: `1.5px solid ${border}`, background: isDark ? '#0d1c38' : '#faf8f4', color: text, fontSize: 13, outline: 'none', boxSizing: 'border-box' };

  const balance = user?.affiliate?.coinsBalance ?? 0;
  const parsedAmount = parseInt(amount, 10);
  const isValidAmount = amount !== '' && Number.isFinite(parsedAmount) && parsedAmount > 0 && parsedAmount <= balance;

  function load() {
    coinsApi.getHistory().then(d => setHistory(d.data)).catch(() => {}).finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  async function redeem() {
    if (!isValidAmount) return;
    setSubmitting(true);
    try {
      const res = await coinsApi.redeem(parsedAmount);
      showToast(`Redeemed ${amount} coins for MT ${res.cashValue}!`);
      await refreshUser();
      load();
      setModal(false);
      setAmount('');
    } catch (err: any) {
      showToast(err.response?.data?.message ?? 'Redemption failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Zaizah Coins</h1>
          <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Earn and redeem coins for cash</p>
        </div>
        <button onClick={() => setModal(true)}
          style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
          Redeem Coins
        </button>
      </div>

      {/* Balance */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '24px', boxShadow: shadow, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: `${GOLD}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Coins size={32} color={GOLD} />
        </div>
        <div>
          <p style={{ color: muted, fontSize: 12, margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Coins Balance</p>
          <p style={{ color: GOLD, fontSize: 36, fontWeight: 800, margin: '8px 0 4px', letterSpacing: '-1px' }}>{balance.toLocaleString()}</p>
          <p style={{ color: muted, fontSize: 12, margin: 0 }}>coins available to redeem</p>
        </div>
      </div>

      {/* History */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Coins Ledger</h2>
        </div>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : history.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 120, gap: 8 }}>
            <Coins size={28} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No coin transactions yet</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['Type', 'Amount', 'Balance After', 'Description', 'Expires', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map(c => (
                <tr key={c.id} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${TYPE_COLORS[c.type] ?? '#888'}20`, color: TYPE_COLORS[c.type] ?? '#888' }}>
                      {c.type}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: c.amount > 0 ? '#10b981' : '#ef4444' }}>
                    {c.amount > 0 ? '+' : ''}{c.amount}
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: text }}>{c.balance}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{c.description}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>
                    {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </ScrollTable>
        )}
      </div>

      {/* Redeem Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 20 }}>
          <div style={{ background: card, borderRadius: 20, border: `1px solid ${border}`, padding: 28, width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ color: text, fontSize: 17, fontWeight: 700, margin: 0 }}>Redeem Coins</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, display: 'flex' }}><X size={18} /></button>
            </div>
            <div style={{ background: `${GOLD}12`, borderRadius: 10, padding: '10px 14px' }}>
              <p style={{ color: muted, fontSize: 12, margin: 0 }}>Available Balance</p>
              <p style={{ color: GOLD, fontSize: 20, fontWeight: 800, margin: '2px 0 0' }}>{balance.toLocaleString()} coins</p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 7 }}>Coins to Redeem</label>
              <input type="number" style={inputStyle} value={amount} onChange={e => setAmount(e.target.value)} max={balance} min={1} placeholder="Enter amount" />
              <p style={{ color: muted, fontSize: 11, marginTop: 6, marginBottom: 0 }}>Cash value is calculated when you submit</p>
            </div>
            <button onClick={redeem} disabled={submitting || !isValidAmount}
              style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: (submitting || !isValidAmount) ? 0.6 : 1 }}>
              {submitting && <Loader2 size={15} className="animate-spin" />}
              Redeem Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
