import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import useStore from '../../store/useStore';
import { fmt } from '../../utils';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background:'var(--bg-elevated)', border:'1px solid var(--bdr-strong)',
      borderRadius:'var(--r-sm)', padding:'0.65rem 0.9rem',
      boxShadow:'var(--sh-sm)', fontSize:'0.8rem',
    }}>
      <p style={{ color:'var(--text-2)', marginBottom:'0.4rem', fontWeight:500 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.name==='income' ? 'var(--green)' : 'var(--red)', marginBottom:'0.15rem' }}>
          {p.name.charAt(0).toUpperCase()+p.name.slice(1)}: <strong>{fmt(p.value)}</strong>
        </p>
      ))}
    </div>
  );
};

export default function BalanceTrend() {
  const getMonthlyData = useStore(s => s.getMonthlyData);
  const data = getMonthlyData().slice(-6);

  return (
    <div style={{
      background:'var(--bg-card)', border:'1px solid var(--bdr)',
      borderRadius:'var(--r)', padding:'1.5rem',
    }}>
      <div style={{ marginBottom:'1.25rem', display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>
        <div>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', fontWeight:400 }}>Balance Trend</h3>
          <p style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:'0.15rem' }}>6-month income vs expenses</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'0.85rem', fontSize:'0.72rem', color:'var(--text-2)' }}>
          <span style={{ display:'flex',alignItems:'center',gap:'0.35rem' }}>
            <span style={{ width:8,height:8,borderRadius:'50%',background:'var(--green)',display:'inline-block' }}/>Income
          </span>
          <span style={{ display:'flex',alignItems:'center',gap:'0.35rem' }}>
            <span style={{ width:8,height:8,borderRadius:'50%',background:'var(--red)',display:'inline-block' }}/>Expenses
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top:4, right:4, left:0, bottom:0 }}>
          <defs>
            <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.18}/>
              <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f87171" stopOpacity={0.18}/>
              <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fontSize:11 }} />
          <YAxis tickFormatter={v => '₹'+(v>=1000?(v/1000).toFixed(0)+'k':v)} tick={{ fontSize:11 }} width={52} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="income"  stroke="#34d399" strokeWidth={2} fill="url(#gIncome)"  dot={{ r:3, fill:'#34d399' }} />
          <Area type="monotone" dataKey="expense" stroke="#f87171" strokeWidth={2} fill="url(#gExpense)" dot={{ r:3, fill:'#f87171' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
