import React, { useEffect, useRef } from 'react';

export default function SummaryCard({ label, value, sub, subPositive, accent, decoration, delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    const timer = setTimeout(() => {
      el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const isGold = accent === 'gold';

  return (
    <div ref={ref} style={{
      background: isGold
        ? 'linear-gradient(135deg,#172240 0%,#0e1830 100%)'
        : 'var(--bg-card)',
      border: `1px solid ${isGold ? 'var(--gold-bdr)' : 'var(--bdr)'}`,
      borderRadius: 'var(--r)',
      padding: '1.4rem 1.5rem',
      position: 'relative',
      overflow: 'hidden',
      cursor: 'default',
      transition: 'transform var(--t), box-shadow var(--t)',
    }}
    onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='var(--sh-sm)';}}
    onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='';}}>

      <div style={{ fontSize:'0.7rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-3)', marginBottom:'0.55rem' }}>
        {label}
      </div>

      <div style={{
        fontFamily:"'Playfair Display',serif",
        fontSize:'1.9rem', lineHeight:1.1, marginBottom:'0.6rem',
        color: isGold ? 'var(--gold-lt)' : 'var(--text-1)',
      }}>
        {value}
      </div>

      {sub && (
        <div style={{
          fontSize:'0.72rem', fontWeight:500,
          color: subPositive ? 'var(--green)' : 'var(--red)',
          display:'flex', alignItems:'center', gap:'0.25rem',
        }}>
          <span>{subPositive ? '↑' : '↓'}</span>{sub}
        </div>
      )}

      {decoration && (
        <div style={{
          position:'absolute', bottom:'-10px', right:'10px',
          fontSize:'4.5rem', lineHeight:1,
          color:'rgba(255,255,255,0.025)',
          fontFamily:"'Playfair Display',serif",
          pointerEvents:'none',
          userSelect:'none',
        }}>{decoration}</div>
      )}
    </div>
  );
}
