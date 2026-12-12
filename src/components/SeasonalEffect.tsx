import type { CSSProperties } from 'react';
import styles from './SeasonalEffect.module.css';

type SeasonTheme = 'december' | 'newyear' | 'independence' | null;

interface ParticleSpec {
  x: string;
  size: string;
  dur: string;
  delay: string;
  drift: string;
  opacity: number;
  desktopOnly?: boolean;
}

const PARTICLES: ParticleSpec[] = [
  { x: '4%',  size: '14px', dur: '13s', delay: '0s',   drift: '22px',  opacity: 0.45 },
  { x: '12%', size: '10px', dur: '16s', delay: '-4s',  drift: '-18px', opacity: 0.35, desktopOnly: true },
  { x: '20%', size: '16px', dur: '14s', delay: '-7s',  drift: '26px',  opacity: 0.42 },
  { x: '28%', size: '11px', dur: '18s', delay: '-2s',  drift: '-24px', opacity: 0.32, desktopOnly: true },
  { x: '36%', size: '13px', dur: '15s', delay: '-10s', drift: '18px',  opacity: 0.4 },
  { x: '45%', size: '15px', dur: '12s', delay: '-5s',  drift: '-20px', opacity: 0.38 },
  { x: '54%', size: '11px', dur: '17s', delay: '-8s',  drift: '24px',  opacity: 0.34, desktopOnly: true },
  { x: '62%', size: '14px', dur: '14s', delay: '-1s',  drift: '-16px', opacity: 0.44 },
  { x: '70%', size: '12px', dur: '16s', delay: '-11s', drift: '20px',  opacity: 0.36, desktopOnly: true },
  { x: '78%', size: '16px', dur: '13s', delay: '-6s',  drift: '-22px', opacity: 0.42 },
  { x: '86%', size: '10px', dur: '19s', delay: '-3s',  drift: '16px',  opacity: 0.32, desktopOnly: true },
  { x: '93%', size: '14px', dur: '15s', delay: '-9s',  drift: '-18px', opacity: 0.4 },
  { x: '9%',  size: '12px', dur: '17s', delay: '-12s', drift: '14px',  opacity: 0.34, desktopOnly: true },
  { x: '49%', size: '13px', dur: '15s', delay: '-13s', drift: '-15px', opacity: 0.36, desktopOnly: true },
  { x: '82%', size: '12px', dur: '16s', delay: '-14s', drift: '19px',  opacity: 0.35, desktopOnly: true },
];

function getActiveSeason(now: Date): SeasonTheme {
  const month = now.getMonth() + 1; // 1-12
  const day = now.getDate();

  if (month === 12) return 'december';
  if (month === 1 && day <= 7) return 'newyear';
  if (month === 10 && day <= 3) return 'independence';
  return null;
}

function getThemeVisuals(theme: Exclude<SeasonTheme, null>, index: number): { glyph: string; color: string } {
  if (theme === 'december') {
    const glyphs = ['❄', '✦', '❄', '•'];
    const colors = ['#60A5FA', '#F59E0B', '#93C5FD', '#3B82F6'];
    return {
      glyph: glyphs[index % glyphs.length],
      color: colors[index % colors.length],
    };
  }
  if (theme === 'newyear') {
    const glyphs = ['✦', '★', '•'];
    const colors = ['#2563EB', '#F59E0B', '#ED7D31'];
    return {
      glyph: glyphs[index % glyphs.length],
      color: colors[index % colors.length],
    };
  }
  // Nigeria Independence Day (Oct 1–3)
  const glyphs = ['✦', '•'];
  const colors = ['#008751', '#16A34A', '#94A3B8'];
  return {
    glyph: glyphs[index % glyphs.length],
    color: colors[index % colors.length],
  };
}

/**
 * Pure-CSS, GPU-composited seasonal ambient animation.
 * - Active automatically in December (snowflakes & gold sparkles),
 *   New Year week (Jan 1–7), and Nigeria Independence (Oct 1–3).
 * - Zero JS animation loop, reduced particle count on mobile,
 *   respects prefers-reduced-motion, and never blocks clicks.
 */
export default function SeasonalEffect() {
  const theme = getActiveSeason(new Date());
  if (!theme) return null;

  return (
    <div className={styles.layer} aria-hidden="true">
      {PARTICLES.map((p, idx) => {
        const { glyph, color } = getThemeVisuals(theme, idx);
        const vars = {
          '--x': p.x,
          '--size': p.size,
          '--dur': p.dur,
          '--delay': p.delay,
          '--drift': p.drift,
          '--opacity': String(p.opacity),
          '--color': color,
        } as CSSProperties;

        return (
          <span
            key={idx}
            className={`${styles.particle} ${p.desktopOnly ? styles.desktopOnly : ''}`}
            style={vars}
          >
            {glyph}
          </span>
        );
      })}
    </div>
  );
}
