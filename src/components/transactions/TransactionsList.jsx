import React, { useState, useMemo } from 'react';
import { Search, Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import useStore from '../../store/useStore';
import { CATEGORY_META, CATEGORIES } from '../../data/mockData';
import { fmt, fmtDate } from '../../utils';
import TransactionModal from './TransactionModal';

const selStyle = {
  padding:'0.55rem 2rem 0.55rem 0.8rem',
  background:'var(--bg-card)', border:'1px solid var(--bdr-strong)',
  borderRadius:'var(--r-sm)', fontSize:'0.82rem', color:'var(--text-1)',
  outline:'none', cursor:'pointer', appearance:'none',
  backgroundImage:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%233d5070' stroke-width='1.5' stroke-linecap='round' fill='none'/%3E%3C/svg%3E\")",
  backgroundRepeat:'no-repeat', backgroundPosition:'right 0.7rem center',
  transition:'border-color var(--t)',
};

export default function TransactionsList() {
  const {
    filters, setFilter, clearFilters,
    currentPage, setCurrentPage, pageSize,
    role, deleteTransaction,
    getFilteredTransactions,
  } = useStore();

  const [modal, setModal] = useState(null); // null | 'add' | tx-object

  const filtered = useMemo(() => getFilteredTransactions(), [
    // re-compute when filters or transactions change
    filters.search, filters.type, filters.category, filters.sortBy,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useStore.getState().transactions,
  ]);

  // Re-subscribe to transactions changes
  const transactions = useStore(s => s.transactions);
  const allFiltered = useMemo(() => getFilteredTransactions(), [transactions, filters]);

  const totalPages = Math.max(1, Math.ceil(allFiltered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = allFiltered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const isAdmin = role === 'admin';

  const handleDelete = (id) => {
    if (window.confirm('Delete this transaction?')) deleteTransaction(id);
  };

  return (
    <div className="fade-up">
      {/* Toolbar */}
      <div style={{ display:'flex', gap:'0.65rem', marginBottom:'1rem', flexWrap:'wrap', alignItems:'center' }}>
        {/* Search */}
        <div style={{ position:'relative', flex:'1', minWidth:'180px' }}>
          <Search size={14} style={{ position:'absolute', left:'0.8rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-3)', pointerEvents:'none' }}/>
          <input value={filters.search} onChange={e=>{setFilter('search',e.target.value);setCurrentPage(1);}}
            placeholder="Search transactions…"
            style={{
              width:'100%', padding:'0.55rem 0.8rem 0.55rem 2.1rem',
              background:'var(--bg-card)', border:'1px solid var(--bdr-strong)',
              borderRadius:'var(--r-sm)', fontSize:'0.85rem', color:'var(--text-1)', outline:'none',
            }}
            onFocus={e=>e.currentTarget.style.borderColor='var(--gold-bdr)'}
            onBlur={e=>e.currentTarget.style.borderColor='var(--bdr-strong)'}/>
        </div>

        <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
          <select value={filters.type} onChange={e=>{setFilter('type',e.target.value);setCurrentPage(1);}} style={selStyle}>
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select value={filters.category} onChange={e=>{setFilter('category',e.target.value);setCurrentPage(1);}} style={selStyle}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
          </select>

          <select value={filters.sortBy} onChange={e=>{setFilter('sortBy',e.target.value);setCurrentPage(1);}} style={selStyle}>
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>

          {(filters.search||filters.type||filters.category) && (
            <button onClick={()=>{clearFilters();setCurrentPage(1);}} style={{
              padding:'0.55rem 0.8rem', border:'1px solid var(--bdr-strong)',
              borderRadius:'var(--r-sm)', fontSize:'0.8rem', color:'var(--text-2)', transition:'var(--t)',
            }}>Clear</button>
          )}
        </div>

        {isAdmin && (
          <button onClick={()=>setModal('add')} style={{
            display:'flex', alignItems:'center', gap:'0.4rem',
            padding:'0.55rem 1.1rem', background:'var(--gold)',
            borderRadius:'var(--r-sm)', fontSize:'0.85rem', fontWeight:600, color:'#080d18', transition:'var(--t)',
          }}
          onMouseEnter={e=>{e.currentTarget.style.background='var(--gold-lt)';e.currentTarget.style.transform='translateY(-1px)';}}
          onMouseLeave={e=>{e.currentTarget.style.background='var(--gold)';e.currentTarget.style.transform='';}}>
            <Plus size={14}/> Add
          </button>
        )}
      </div>

      {/* Table card */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--bdr)', borderRadius:'var(--r)', overflow:'hidden' }}>
        {allFiltered.length === 0 ? (
          <div style={{ padding:'4rem 2rem', textAlign:'center', color:'var(--text-3)' }}>
            <div style={{ fontSize:'3rem', marginBottom:'0.75rem', opacity:0.3 }}>◎</div>
            <p style={{ fontSize:'1rem', fontWeight:500, color:'var(--text-2)', marginBottom:'0.3rem' }}>No transactions found</p>
            <span style={{ fontSize:'0.82rem' }}>Try adjusting your filters</span>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', minWidth:'540px' }}>
              <thead>
                <tr style={{ background:'var(--bg-elevated)' }}>
                  {['Date','Description','Category','Type','Amount', ...(isAdmin?['Actions']:[])].map(h=>(
                    <th key={h} style={{
                      padding:'0.7rem 1.1rem', textAlign: h==='Amount'||h==='Actions' ? 'right':'left',
                      fontSize:'0.68rem', fontWeight:600, textTransform:'uppercase',
                      letterSpacing:'0.1em', color:'var(--text-3)',
                      borderBottom:'1px solid var(--bdr)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((t, i) => {
                  const meta = CATEGORY_META[t.category] || CATEGORY_META['Other'];
                  return (
                    <tr key={t.id} style={{ borderBottom: i<paginated.length-1?'1px solid var(--bdr)':'none', transition:'background var(--t)' }}
                      onMouseEnter={e=>e.currentTarget.style.background='var(--bg-hover)'}
                      onMouseLeave={e=>e.currentTarget.style.background=''}>
                      <td style={{ padding:'0.82rem 1.1rem', fontSize:'0.8rem', color:'var(--text-3)', whiteSpace:'nowrap' }}>{fmtDate(t.date)}</td>
                      <td style={{ padding:'0.82rem 1.1rem', fontSize:'0.85rem', fontWeight:500, color:'var(--text-1)' }}>{t.description}</td>
                      <td style={{ padding:'0.82rem 1.1rem' }}>
                        <span style={{
                          display:'inline-flex', alignItems:'center', gap:'0.3rem',
                          padding:'0.2rem 0.6rem', background:'var(--bg-elevated)',
                          border:'1px solid var(--bdr)', borderRadius:'999px',
                          fontSize:'0.73rem', fontWeight:500, color:'var(--text-2)',
                        }}>
                          {meta.icon} {t.category}
                        </span>
                      </td>
                      <td style={{ padding:'0.82rem 1.1rem' }}>
                        <span style={{
                          display:'inline-block', padding:'0.2rem 0.6rem',
                          background: t.type==='income'?'var(--green-dim)':'var(--red-dim)',
                          color: t.type==='income'?'var(--green)':'var(--red)',
                          borderRadius:'999px', fontSize:'0.72rem', fontWeight:600, letterSpacing:'0.04em',
                        }}>{t.type}</span>
                      </td>
                      <td style={{ padding:'0.82rem 1.1rem', textAlign:'right', fontFamily:"'Playfair Display',serif", fontSize:'0.95rem',
                        color: t.type==='income'?'var(--green)':'var(--red)' }}>
                        {t.type==='income'?'+':'-'}{fmt(t.amount)}
                      </td>
                      {isAdmin && (
                        <td style={{ padding:'0.82rem 1.1rem', textAlign:'right' }}>
                          <div style={{ display:'flex', gap:'0.35rem', justifyContent:'flex-end' }}>
                            <button onClick={()=>setModal(t)} style={{
                              width:28,height:28,borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',
                              border:'1px solid var(--bdr)',color:'var(--text-3)',transition:'var(--t)',
                            }}
                            onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--gold-bdr)';e.currentTarget.style.color='var(--gold)';}}
                            onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--bdr)';e.currentTarget.style.color='var(--text-3)';}}>
                              <Pencil size={11}/>
                            </button>
                            <button onClick={()=>handleDelete(t.id)} style={{
                              width:28,height:28,borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',
                              border:'1px solid var(--bdr)',color:'var(--text-3)',transition:'var(--t)',
                            }}
                            onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--red)';e.currentTarget.style.color='var(--red)';}}
                            onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--bdr)';e.currentTarget.style.color='var(--text-3)';}}>
                              <Trash2 size={11}/>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'0.75rem', fontSize:'0.78rem', color:'var(--text-3)' }}>
        <span>{allFiltered.length} transaction{allFiltered.length!==1?'s':''}</span>
        {totalPages > 1 && (
          <div style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
            <button onClick={()=>setCurrentPage(Math.max(1,safePage-1))} disabled={safePage===1}
              style={{ width:28,height:28,borderRadius:6,border:'1px solid var(--bdr)',display:'flex',alignItems:'center',justifyContent:'center',
                color: safePage===1?'var(--text-3)':'var(--text-2)', cursor: safePage===1?'default':'pointer' }}>
              <ChevronLeft size={13}/>
            </button>
            {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
              <button key={p} onClick={()=>setCurrentPage(p)} style={{
                width:28,height:28,borderRadius:6,fontSize:'0.78rem',
                border:'1px solid var(--bdr)',
                background: p===safePage?'var(--gold-dim)':'transparent',
                borderColor: p===safePage?'var(--gold-bdr)':'var(--bdr)',
                color: p===safePage?'var(--gold-lt)':'var(--text-2)',
                transition:'var(--t)',
              }}>{p}</button>
            ))}
            <button onClick={()=>setCurrentPage(Math.min(totalPages,safePage+1))} disabled={safePage===totalPages}
              style={{ width:28,height:28,borderRadius:6,border:'1px solid var(--bdr)',display:'flex',alignItems:'center',justifyContent:'center',
                color: safePage===totalPages?'var(--text-3)':'var(--text-2)', cursor: safePage===totalPages?'default':'pointer' }}>
              <ChevronRight size={13}/>
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <TransactionModal
          tx={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
