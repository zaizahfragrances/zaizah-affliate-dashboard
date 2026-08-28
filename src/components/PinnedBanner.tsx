import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { refSlug } from '../config';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function PinnedBanner() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const code = user?.affiliate?.referralCode ?? '';
  // refSlug() always builds against the real /ref/:code route + current STORE_URL —
  // preferred over the stored referralLink, which can go stale for affiliates who
  // registered before a domain/route change.
  const link = refSlug(code);

  function copy() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '8px 20px', background: NAVY,
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      flexShrink: 0,
    }}>
      <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>
        YOUR LINK
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ color: GOLD, fontSize: 12, fontWeight: 500, fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
          {link}
        </span>
      </div>
      <button onClick={copy}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '5px 14px', borderRadius: 8, border: 'none',
          background: copied ? '#16a34a22' : `${GOLD}22`,
          color: copied ? '#4ade80' : GOLD,
          fontSize: 12, fontWeight: 600, cursor: 'pointer',
          flexShrink: 0, transition: 'all 0.2s',
        }}>
        {copied ? <Check size={13} /> : <Copy size={13} />}
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}
