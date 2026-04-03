import React from 'react';
import useStore from '../../store/useStore';
import { CATEGORY_META } from '../../data/mockData';
import { fmt, fmtShort } from '../../utils';

export default function RecentTransactions() {
  const { transactions, setActivePage } = useStore();
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return (
    <div style={{ background:'var(--bg-card)', border:'1px solid var(--bdr)', borderRadius:'var(--r)', padding:'1.5rem' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1rem' }}>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', fontWeight:400 }}>Recent Transactions</h3>
        <button onClick={() => setActivePage('transactions')} style={{
          fontSize:'0.78rem', color:'var(--gold)', fontWeight:500, transition:'var(--t)',
        }}
        onMouseEnter={e=>e.currentTarget.style.color='var(--gold-lt)'}
        onMouseLeave={e=>e.currentTarget.style.color='var(--gold)'}>
          View all →
        </button>
      </div>

      {recent.length === 0 ? (
        <p style={{ color:'var(--text-3)', fontSize:'0.85rem', textAlign:'center', padding:'2rem 0' }}>No transactions yet</p>
      ) : (
        <div style={{ display:'flex', flexDirection:'column' }}>
          {recent.map((t, i) => {
            const meta = CATEGORY_META[t.category] || CATEGORY_META['Other'];
            return (
              <div key={t.id} style={{
                display:'flex', alignItems:'center', gap:'0.85rem',
                padding:'0.65rem 0',
                borderBottom: i < recent.length - 1 ? '1px solid var(--bdr)' : 'none',
              }}>
                <div style={{
                  width:36, height:36, borderRadius:10, flexShrink:0,
                  background: meta.bg, display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'1rem',
                }}>{meta.icon}</div>

                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:'0.85rem', fontWeight:500, color:'var(--text-1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {t.description}
                  </div>
                  <div style={{ fontSize:'0.71rem', color:'var(--text-3)' }}>
                    {fmtShort(t.date)} · {t.category}
                  </div>
                </div>

                <div style={{
                  fontFamily:"'Playfair Display',serif", fontSize:'0.95rem',
                  color: t.type === 'income' ? 'var(--green)' : 'var(--red)',
                  flexShrink:0,
                }}>
                  {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
