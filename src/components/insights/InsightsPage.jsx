import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import useStore from '../../store/useStore';
import { CATEGORY_META } from '../../data/mockData';
import { fmt, fmtShort } from '../../utils';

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
        <p key={p.name} style={{ color: p.dataKey==='income'?'var(--green)':'var(--red)', marginBottom:'0.15rem' }}>
          {p.name}: <strong>{fmt(p.value)}</strong>
        </p>
      ))}
    </div>
  );
};

function InsightCard({ icon, label, value, detail, highlight }) {
  return (
    <div style={{
      background: highlight ? 'linear-gradient(135deg,rgba(201,168,76,0.1) 0%,var(--bg-card) 100%)' : 'var(--bg-card)',
      border: `1px solid ${highlight ? 'var(--gold-bdr)' : 'var(--bdr)'}`,
      borderRadius:'var(--r)', padding:'1.35rem',
      display:'flex', alignItems:'flex-start', gap:'1rem',
      transition:'transform var(--t), box-shadow var(--t)',
    }}
    onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='var(--sh-sm)';}}
    onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='';}}>
      <span style={{ fontSize:'1.5rem', flexShrink:0 }}>{icon}</span>
      <div>
        <div style={{ fontSize:'0.69rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-3)', marginBottom:'0.3rem' }}>{label}</div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.15rem', color:'var(--text-1)', lineHeight:1.2 }}>{value}</div>
        {detail && <div style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:'0.2rem' }}>{detail}</div>}
      </div>
    </div>
  );
}

export default function InsightsPage() {
  const { transactions, getMonthlyData, getCategorySpend } = useStore();

  const monthly = getMonthlyData();
  const catSpend = getCategorySpend();
  const totalExpense = catSpend.reduce((s,[,v])=>s+v,0);

  // Insights
  const topCat = catSpend[0];
  const bestIncome = monthly.reduce((best,m)=>m.income>(best?.income||0)?m:best, null);
  const avgSpend = monthly.length > 0 ? Math.round(monthly.reduce((s,m)=>s+m.expense,0)/monthly.length) : 0;

  const dayCount = {};
  transactions.forEach(t=>{ dayCount[t.date]=(dayCount[t.date]||0)+1; });
  const busiestEntry = Object.entries(dayCount).sort((a,b)=>b[1]-a[1])[0];

  // Net savings per month
  const savingsData = monthly.map(m=>({ label:m.label, net:m.net, month:m.month }));

  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
      {/* Insight cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'1rem' }}>
        <InsightCard highlight icon="🏆" label="Top Spending Category"
          value={topCat?.[0] || '—'}
          detail={topCat ? fmt(topCat[1]) + ' spent' : 'No data'} />
        <InsightCard icon="📈" label="Best Income Month"
          value={bestIncome?.label || '—'}
          detail={bestIncome ? fmt(bestIncome.income) : 'No data'} />
        <InsightCard icon="💡" label="Avg Monthly Spend"
          value={fmt(avgSpend)}
          detail="Across all categories" />
        <InsightCard icon="⚡" label="Most Active Day"
          value={busiestEntry ? fmtShort(busiestEntry[0]) : '—'}
          detail={busiestEntry ? `${busiestEntry[1]} transactions` : 'No data'} />
      </div>

      {/* Monthly comparison */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--bdr)', borderRadius:'var(--r)', padding:'1.5rem' }}>
        <div style={{ marginBottom:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', fontWeight:400 }}>Monthly Comparison</h3>
          <p style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:'0.15rem' }}>Income vs Expenses per month</p>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={monthly} margin={{ top:4, right:4, left:0, bottom:0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fontSize:11 }}/>
            <YAxis tickFormatter={v=>'₹'+(v>=1000?(v/1000).toFixed(0)+'k':v)} tick={{ fontSize:11 }} width={52}/>
            <Tooltip content={<CustomTooltip />}/>
            <Legend wrapperStyle={{ fontSize:12, fontFamily:'Outfit,sans-serif' }}
              formatter={v=>v.charAt(0).toUpperCase()+v.slice(1)}/>
            <Bar dataKey="income"  fill="rgba(52,211,153,0.75)"  radius={[5,5,0,0]} name="income"/>
            <Bar dataKey="expense" fill="rgba(248,113,113,0.75)" radius={[5,5,0,0]} name="expense"/>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Net savings trend */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--bdr)', borderRadius:'var(--r)', padding:'1.5rem' }}>
        <div style={{ marginBottom:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', fontWeight:400 }}>Monthly Net Savings</h3>
          <p style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:'0.15rem' }}>Income minus expenses each month</p>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
          {savingsData.map(({ label, net }) => {
            const maxNet = Math.max(...savingsData.map(d=>Math.abs(d.net)), 1);
            const pct = Math.abs(net) / maxNet * 100;
            const pos = net >= 0;
            return (
              <div key={label} style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
                <span style={{ minWidth:55, fontSize:'0.78rem', color:'var(--text-3)', textAlign:'right' }}>{label}</span>
                <div style={{ flex:1, height:8, background:'var(--bdr)', borderRadius:4, overflow:'hidden' }}>
                  <div style={{
                    height:'100%', width:`${pct}%`,
                    background: pos ? 'var(--green)' : 'var(--red)',
                    borderRadius:4, transition:'width 0.8s cubic-bezier(.4,0,.2,1)',
                  }}/>
                </div>
                <span style={{ minWidth:80, fontSize:'0.82rem', fontWeight:500, color: pos?'var(--green)':'var(--red)', textAlign:'right',
                  fontFamily:"'Playfair Display',serif" }}>
                  {pos?'+':''}{fmt(net)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category breakdown */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--bdr)', borderRadius:'var(--r)', padding:'1.5rem' }}>
        <div style={{ marginBottom:'1rem' }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', fontWeight:400 }}>Category Breakdown</h3>
          <p style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:'0.15rem' }}>Total spending by category</p>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.65rem' }}>
          {catSpend.map(([cat, amt]) => {
            const meta = CATEGORY_META[cat] || CATEGORY_META['Other'];
            const pct = totalExpense > 0 ? (amt/totalExpense*100).toFixed(1) : 0;
            return (
              <div key={cat} style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
                <div style={{ minWidth:145, display:'flex', alignItems:'center', gap:'0.45rem', fontSize:'0.82rem', color:'var(--text-2)' }}>
                  <span>{meta.icon}</span>{cat}
                </div>
                <div style={{ flex:1, height:6, background:'var(--bdr)', borderRadius:3, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${pct}%`, background:meta.color, borderRadius:3, transition:'width 0.9s ease' }}/>
                </div>
                <span style={{ minWidth:80, fontSize:'0.82rem', fontWeight:500, color:'var(--text-1)', textAlign:'right' }}>
                  {fmt(amt)}
                </span>
                <span style={{ minWidth:38, fontSize:'0.72rem', color:'var(--text-3)', textAlign:'right' }}>{pct}%</span>
              </div>
            );
          })}
          {catSpend.length === 0 && (
            <p style={{ color:'var(--text-3)', textAlign:'center', padding:'1.5rem 0', fontSize:'0.85rem' }}>No expense data</p>
          )}
        </div>
      </div>
    </div>
  );
}
