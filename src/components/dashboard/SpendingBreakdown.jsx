import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import useStore from '../../store/useStore';
import { CATEGORY_META } from '../../data/mockData';
import { fmt } from '../../utils';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div style={{
      background:'var(--bg-elevated)', border:'1px solid var(--bdr-strong)',
      borderRadius:'var(--r-sm)', padding:'0.6rem 0.85rem',
      boxShadow:'var(--sh-sm)', fontSize:'0.8rem',
    }}>
      <p style={{ color:'var(--text-1)', fontWeight:500 }}>{name}</p>
      <p style={{ color:'var(--text-2)', marginTop:'0.1rem' }}>{fmt(value)}</p>
    </div>
  );
};

export default function SpendingBreakdown() {
  const getCategorySpend = useStore(s => s.getCategorySpend);
  const data = getCategorySpend().slice(0, 6).map(([cat, amt]) => ({
    name: cat, value: amt,
    color: CATEGORY_META[cat]?.color || '#8b7355',
    icon: CATEGORY_META[cat]?.icon || '📁',
  }));

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div style={{
      background:'var(--bg-card)', border:'1px solid var(--bdr)',
      borderRadius:'var(--r)', padding:'1.5rem',
    }}>
      <div style={{ marginBottom:'1.25rem' }}>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', fontWeight:400 }}>Spending Breakdown</h3>
        <p style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:'0.15rem' }}>By category</p>
      </div>

      <div style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
              dataKey="value" paddingAngle={3}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div style={{ width:'100%', display:'flex', flexDirection:'column', gap:'0.45rem', marginTop:'0.5rem' }}>
          {data.map((d) => (
            <div key={d.name} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', fontSize:'0.76rem' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--text-2)' }}>
                <span style={{ width:8, height:8, borderRadius:2, background:d.color, flexShrink:0, display:'inline-block' }}/>
                <span>{d.icon} {d.name}</span>
              </div>
              <span style={{ color:'var(--text-3)', fontWeight:500 }}>
                {total > 0 ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
