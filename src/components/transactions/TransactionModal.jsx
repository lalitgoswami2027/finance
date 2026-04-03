import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import useStore from '../../store/useStore';
import { CATEGORIES } from '../../data/mockData';
import { today } from '../../utils';

const field = (label, children) => (
  <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
    <label style={{ fontSize:'0.7rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--text-3)' }}>{label}</label>
    {children}
  </div>
);

const inputStyle = {
  padding:'0.62rem 0.9rem', background:'var(--bg-elevated)',
  border:'1px solid var(--bdr-strong)', borderRadius:'var(--r-sm)',
  fontSize:'0.875rem', color:'var(--text-1)', outline:'none',
  transition:'border-color var(--t)',
};

export default function TransactionModal({ tx, onClose }) {
  const { addTransaction, updateTransaction } = useStore();
  const isEdit = !!tx;

  const [form, setForm] = useState({
    description: tx?.description || '',
    amount: tx?.amount || '',
    type: tx?.type || 'expense',
    category: tx?.category || 'Food & Dining',
    date: tx?.date || today(),
  });
  const [error, setError] = useState('');

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSave = () => {
    if (!form.description.trim()) return setError('Description is required.');
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) return setError('Enter a valid amount.');
    if (!form.date) return setError('Date is required.');
    setError('');

    const data = { ...form, amount: amt };
    isEdit ? updateTransaction(tx.id, data) : addTransaction(data);
    onClose();
  };

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{
      position:'fixed', inset:0, background:'rgba(0,0,0,0.75)',
      backdropFilter:'blur(4px)', zIndex:500,
      display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem',
    }}>
      <div style={{
        background:'var(--bg-surface)', border:'1px solid var(--bdr-strong)',
        borderRadius:'var(--r-lg)', width:'100%', maxWidth:460,
        boxShadow:'var(--sh)', animation:'fadeUp 0.25s ease both',
      }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1.4rem 1.6rem 1rem', borderBottom:'1px solid var(--bdr)' }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.15rem', fontWeight:400 }}>
            {isEdit ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button onClick={onClose} style={{
            width:28, height:28, borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center',
            border:'1px solid var(--bdr-strong)', color:'var(--text-3)', transition:'var(--t)',
          }}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--red)';e.currentTarget.style.color='var(--red)';}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--bdr-strong)';e.currentTarget.style.color='var(--text-3)';}}>
            <X size={13}/>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding:'1.25rem 1.6rem', display:'flex', flexDirection:'column', gap:'0.9rem' }}>
          {field('Description',
            <input value={form.description} onChange={e=>set('description',e.target.value)}
              placeholder="e.g. Grocery shopping" style={inputStyle}
              onFocus={e=>e.currentTarget.style.borderColor='var(--gold-bdr)'}
              onBlur={e=>e.currentTarget.style.borderColor='var(--bdr-strong)'}/>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
            {field('Amount (₹)',
              <input type="number" value={form.amount} onChange={e=>set('amount',e.target.value)}
                placeholder="0.00" min="0" step="0.01" style={inputStyle}
                onFocus={e=>e.currentTarget.style.borderColor='var(--gold-bdr)'}
                onBlur={e=>e.currentTarget.style.borderColor='var(--bdr-strong)'}/>
            )}
            {field('Type',
              <select value={form.type} onChange={e=>set('type',e.target.value)} style={{...inputStyle,cursor:'pointer'}}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            )}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
            {field('Category',
              <select value={form.category} onChange={e=>set('category',e.target.value)} style={{...inputStyle,cursor:'pointer'}}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            {field('Date',
              <input type="date" value={form.date} onChange={e=>set('date',e.target.value)} style={inputStyle}
                onFocus={e=>e.currentTarget.style.borderColor='var(--gold-bdr)'}
                onBlur={e=>e.currentTarget.style.borderColor='var(--bdr-strong)'}/>
            )}
          </div>

          {error && <p style={{ fontSize:'0.78rem', color:'var(--red)' }}>{error}</p>}
        </div>

        {/* Footer */}
        <div style={{ display:'flex', gap:'0.65rem', justifyContent:'flex-end', padding:'0.9rem 1.6rem 1.4rem', borderTop:'1px solid var(--bdr)' }}>
          <button onClick={onClose} style={{
            padding:'0.58rem 1.15rem', border:'1px solid var(--bdr-strong)',
            borderRadius:'var(--r-sm)', fontSize:'0.85rem', color:'var(--text-2)', transition:'var(--t)',
          }}
          onMouseEnter={e=>e.currentTarget.style.borderColor='var(--text-2)'}
          onMouseLeave={e=>e.currentTarget.style.borderColor='var(--bdr-strong)'}>
            Cancel
          </button>
          <button onClick={handleSave} style={{
            padding:'0.58rem 1.35rem', background:'var(--gold)', borderRadius:'var(--r-sm)',
            fontSize:'0.85rem', fontWeight:600, color:'#080d18', transition:'var(--t)',
          }}
          onMouseEnter={e=>{e.currentTarget.style.background='var(--gold-lt)';e.currentTarget.style.transform='translateY(-1px)';}}
          onMouseLeave={e=>{e.currentTarget.style.background='var(--gold)';e.currentTarget.style.transform='';}}>
            {isEdit ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}
