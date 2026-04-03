import React from 'react';
import { Menu, Download } from 'lucide-react';
import useStore from '../../store/useStore';

const PAGE_META = {
  dashboard:    { title: 'Overview',     sub: 'Your financial pulse' },
  transactions: { title: 'Transactions', sub: 'Review & manage activity' },
  insights:     { title: 'Insights',     sub: 'Understand your patterns' },
};

export default function Topbar({ onExport }) {
  const { activePage, role, toggleSidebar } = useStore();
  const { title, sub } = PAGE_META[activePage] || PAGE_META.dashboard;
  const now = new Date().toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'long' });

  return (
    <header style={{
      height: 'var(--topbar)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.75rem',
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--bdr)',
      position: 'sticky', top: 0, zIndex: 50,
      gap: '1rem',
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
        <button onClick={toggleSidebar} className="mobile-menu" style={{
          color:'var(--text-2)', display:'none', padding:'4px',
        }}>
          <Menu size={20}/>
        </button>
        <div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.3rem', lineHeight:1.1 }}>{title}</h1>
          <span style={{ fontSize:'0.72rem', color:'var(--text-3)', fontWeight:400 }}>{sub}</span>
        </div>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexShrink:0 }}>
        <span style={{ fontSize:'0.72rem', color:'var(--text-3)' }} className="hide-xs">{now}</span>

        <div style={{
          display:'flex', alignItems:'center', gap:'0.4rem',
          padding:'0.28rem 0.7rem',
          background:'var(--gold-dim)', border:'1px solid var(--gold-bdr)',
          borderRadius:'999px', fontSize:'0.73rem', fontWeight:600,
          color:'var(--gold-lt)', letterSpacing:'0.04em',
        }}>
          <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--gold)',
            animation:'pulse-dot 2s infinite', display:'inline-block' }}/>
          {role.charAt(0).toUpperCase()+role.slice(1)}
        </div>

        <button onClick={onExport} style={{
          display:'flex', alignItems:'center', gap:'0.4rem',
          padding:'0.42rem 0.9rem',
          border:'1px solid var(--bdr-strong)', borderRadius:'var(--r-sm)',
          fontSize:'0.78rem', color:'var(--text-2)',
          transition:'var(--t)',
        }}
        onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--gold-bdr)'; e.currentTarget.style.color='var(--gold-lt)'; }}
        onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--bdr-strong)'; e.currentTarget.style.color='var(--text-2)'; }}>
          <Download size={13}/>
          <span className="hide-xs">Export</span>
        </button>
      </div>

      <style>{`
        @media(max-width:900px){ .mobile-menu{display:flex !important;} }
        @media(max-width:480px){ .hide-xs{display:none !important;} }
      `}</style>
    </header>
  );
}
