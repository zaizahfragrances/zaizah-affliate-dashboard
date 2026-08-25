import { useApp } from '../../context/AppContext';
import { Radio, TrendingUp, Camera, Play } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const CHANNELS = [
  {
    name: 'Social Media',
    icon: <Camera size={20} />,
    color: '#e1306c',
    tips: ['Post unboxing/review content', 'Use trending hashtags', 'Story swipe-up links convert well', 'Reels with fragrance tips'],
  },
  {
    name: 'YouTube',
    icon: <Play size={20} />,
    color: '#ff0000',
    tips: ['Fragrance reviews drive high-intent buyers', 'Mention referral code verbally', 'Pin affiliate link in description', 'Add to Shorts descriptions'],
  },
  {
    name: 'Blog / Website',
    icon: <Radio size={20} />,
    color: '#3b82f6',
    tips: ['Top 10 fragrances listicles perform well', 'Embed banner ads in sidebar', 'Add comparison tables', 'SEO-optimized fragrance reviews'],
  },
  {
    name: 'Paid Ads',
    icon: <TrendingUp size={20} />,
    color: '#8b5cf6',
    tips: ['Use deep links to specific collections', 'Retarget your own audience', 'A/B test ad creative', 'Track with UTM parameters'],
  },
];

export default function AdChannels() {
  const { isDark } = useApp();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Ad Channels</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Best practices for each marketing channel</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {CHANNELS.map(ch => (
          <div key={ch.name} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: ch.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                {ch.icon}
              </div>
              <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>{ch.name}</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {ch.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: ch.color, flexShrink: 0, marginTop: 6 }} />
                  <p style={{ color: muted, fontSize: 13, margin: 0, lineHeight: 1.5 }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
