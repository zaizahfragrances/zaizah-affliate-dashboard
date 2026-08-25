import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { affiliateApi } from '../api';
import { Trophy, TrendingUp, Loader2 } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const TIER_COLOR: Record<string, string> = {
  PRESTIGE_ELITE: GOLD,
  SILVER: '#94a3b8',
  GOLD: '#eab308',
};

const TIER_LABEL: Record<string, string> = {
  PRESTIGE_ELITE: 'Prestige Elite',
  SILVER: 'Silver',
  GOLD: 'Gold',
};

interface TierConfig {
  tier: string;
  rate: number;
  monthlyGoal: number;
  maintenanceMin: number;
  promotionBonus: number;
  recruiterBonusRate: number;
  prestigePrivilegeRate: number;
}

export default function CareerPath() {
  const { isDark } = useApp();
  const { user } = useAuth();
  const [tiers, setTiers] = useState<TierConfig[]>([]);
  const [monthlySales, setMonthlySales] = useState(0);
  const [loading, setLoading] = useState(true);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    Promise.all([affiliateApi.getTiers(), affiliateApi.getMonthlySales()])
      .then(([tierList, sales]) => {
        setTiers(tierList);
        setMonthlySales(sales.monthlySales ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ background: bg, minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
      </div>
    );
  }

  const currentTierKey = user?.affiliate?.tier ?? 'PRESTIGE_ELITE';
  const currentIndex = tiers.findIndex(t => t.tier === currentTierKey);
  const currentTierData = tiers[currentIndex];
  const nextTier = tiers[currentIndex + 1];
  const progress = nextTier
    ? Math.min(100, (monthlySales / nextTier.monthlyGoal) * 100)
    : 100;

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Career Path</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Track your progress through the Zaizah Prestige Club</p>
      </div>

      {/* Current status */}
      {currentTierData && (
        <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '24px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: `${TIER_COLOR[currentTierKey]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Trophy size={26} color={TIER_COLOR[currentTierKey]} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ color: muted, fontSize: 12, margin: 0 }}>Current Tier</p>
              <p style={{ color: TIER_COLOR[currentTierKey], fontSize: 20, fontWeight: 800, margin: '2px 0 0' }}>{TIER_LABEL[currentTierKey]}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: muted, fontSize: 12, margin: 0 }}>Commission Rate</p>
              <p style={{ color: text, fontSize: 26, fontWeight: 800, margin: '2px 0 0' }}>{(currentTierData.rate * 100).toFixed(0)}%</p>
            </div>
          </div>

          {nextTier && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: muted, fontSize: 12 }}>MT {monthlySales.toLocaleString()} this month</span>
                <span style={{ color: muted, fontSize: 12 }}>Next: MT {nextTier.monthlyGoal.toLocaleString()} ({TIER_LABEL[nextTier.tier]})</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: border, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 4, width: `${progress}%`, background: TIER_COLOR[currentTierKey], transition: 'width 0.3s' }} />
              </div>
              <p style={{ color: muted, fontSize: 12, margin: 0 }}>
                MT {Math.max(0, nextTier.monthlyGoal - monthlySales).toLocaleString()} more in monthly sales to reach {TIER_LABEL[nextTier.tier]} ({(nextTier.rate * 100).toFixed(0)}% + MT {nextTier.promotionBonus.toLocaleString()} bonus)
              </p>
            </div>
          )}
          {!nextTier && (
            <p style={{ color: '#10b981', fontSize: 14, fontWeight: 600, margin: 0 }}>You have reached the highest tier!</p>
          )}
        </div>
      )}

      {/* All tiers */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {tiers.map((tier, i) => {
          const isCurrent = tier.tier === currentTierKey;
          const isPast = currentIndex > i;
          const color = TIER_COLOR[tier.tier] ?? GOLD;
          return (
            <div key={tier.tier} style={{
              background: isCurrent ? `${color}08` : card,
              borderRadius: 16,
              border: `1px solid ${isCurrent ? `${color}44` : border}`,
              padding: '18px 20px',
              boxShadow: shadow,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <TrendingUp size={18} color={color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <p style={{ color, fontWeight: 700, fontSize: 14, margin: 0 }}>{TIER_LABEL[tier.tier] ?? tier.tier}</p>
                    {isCurrent && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: color, color: '#fff', fontWeight: 700 }}>Current</span>}
                    {isPast && <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>Completed</span>}
                  </div>
                  <p style={{ color: muted, fontSize: 12, margin: '2px 0 0' }}>
                    {(tier.rate * 100).toFixed(0)}% commission · MT {tier.monthlyGoal.toLocaleString()} monthly goal
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[
                  `${(tier.recruiterBonusRate * 100).toFixed(0)}% recruiter bonus`,
                  `MT ${tier.promotionBonus.toLocaleString()} promotion bonus`,
                  `MT ${tier.maintenanceMin.toLocaleString()} monthly maintenance`,
                  `${(tier.prestigePrivilegeRate * 100).toFixed(0)}% prestige privilege`,
                ].map(p => (
                  <span key={p} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 8, background: isDark ? '#0d1c38' : '#faf8f4', color: muted }}>{p}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
