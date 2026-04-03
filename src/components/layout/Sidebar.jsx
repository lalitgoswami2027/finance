import React from 'react';
import { LayoutDashboard, ArrowLeftRight, Lightbulb, Moon, Sun, X } from 'lucide-react';
import useStore from '../../store/useStore';

const NAV = [
  { id: 'dashboard',    label: 'Overview',     Icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', Icon: ArrowLeftRight },
  { id: 'insights',     label: 'Insights',     Icon: Lightbulb },
];

export default function Sidebar() {
  const { activePage, setActivePage, role, setRole, theme, toggleTheme, sidebarOpen, closeSidebar } = useStore();

  const handleNav = (id) => { setActivePage(id); closeSidebar(); };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={closeSidebar} style={{
          position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',
          zIndex:199,backdropFilter:'blur(2px)'
        }} />
      )}

      <aside style={{
        width: 'var(--sidebar)',
        minHeight: '100vh',
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--bdr)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top:0, left:0, bottom:0,
        zIndex: 200,
        transition: 'transform var(--t-slow)',
        transform: sidebarOpen ? 'translateX(0)' : undefined,
        overflowY: 'auto',
      }} className="sidebar-el">

        {/* Logo */}
        <div style={{ padding:'1.5rem 1.25rem 1rem', borderBottom:'1px solid var(--bdr)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
            <span style={{ fontSize:'1.6rem', color:'var(--gold)', lineHeight:1 }}>◈</span>
            <span style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.4rem', letterSpacing:'0.02em' }}>Finio</span>
          </div>
          <button onClick={closeSidebar} style={{ color:'var(--text-3)', display:'none' }} className="sidebar-close-btn">
            <X size={18}/>
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'1.25rem 0.75rem', display:'flex', flexDirection:'column', gap:'0.2rem' }}>
          {NAV.map(({ id, label, Icon }) => {
            const active = activePage === id;
            return (
              <button key={id} onClick={() => handleNav(id)} style={{
                display:'flex', alignItems:'center', gap:'0.75rem',
                padding:'0.65rem 0.9rem', borderRadius:'var(--r-sm)',
                color: active ? 'var(--gold-lt)' : 'var(--text-2)',
                background: active ? 'var(--gold-dim)' : 'transparent',
                border: active ? '1px solid var(--gold-bdr)' : '1px solid transparent',
                fontSize:'0.875rem', fontWeight: active ? 500 : 400,
                transition:'var(--t)', width:'100%', textAlign:'left',
                cursor:'pointer',
              }}>
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding:'1rem 0.75rem', borderTop:'1px solid var(--bdr)', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {/* Role */}
          <div>
            <div style={{ fontSize:'0.68rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-3)', marginBottom:'0.4rem' }}>Role</div>
            <div style={{ display:'flex', background:'var(--bg-base)', borderRadius:'var(--r-sm)', padding:'3px', border:'1px solid var(--bdr)' }}>
              {['viewer','admin'].map(r => (
                <button key={r} onClick={() => setRole(r)} style={{
                  flex:1, padding:'0.35rem 0.4rem', borderRadius:'5px',
                  fontSize:'0.78rem', fontWeight: role===r ? 600 : 400,
                  background: role===r ? 'var(--gold)' : 'transparent',
                  color: role===r ? '#080d18' : 'var(--text-2)',
                  transition:'var(--t)', textTransform:'capitalize',
                }}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <button onClick={toggleTheme} style={{
            display:'flex', alignItems:'center', gap:'0.6rem',
            padding:'0.5rem 0.75rem', borderRadius:'var(--r-sm)',
            fontSize:'0.8rem', color:'var(--text-2)',
            border:'1px solid var(--bdr)',
            transition:'var(--t)', width:'100%',
          }}>
            {theme === 'dark' ? <Moon size={14}/> : <Sun size={14}/>}
            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </aside>

      <style>{`
        @media (max-width: 900px) {
          .sidebar-el {
            transform: ${sidebarOpen ? 'translateX(0)' : 'translateX(-100%)'} !important;
          }
          .sidebar-close-btn { display:flex !important; }
        }
      `}</style>
    </>
  );
}
