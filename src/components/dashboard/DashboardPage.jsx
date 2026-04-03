import React from 'react';
import useStore from '../../store/useStore';
import SummaryCard from '../shared/SummaryCard';
import BalanceTrend from './BalanceTrend';
import SpendingBreakdown from './SpendingBreakdown';
import RecentTransactions from './RecentTransactions';
import { fmt } from '../../utils';

export default function DashboardPage() {
  const getSummary = useStore(s => s.getSummary);
  const { income, expense, balance, savingsRate } = getSummary();

  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
      {/* Summary cards */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(4,1fr)',
        gap:'1rem',
      }} className="summary-grid">
        <SummaryCard accent="gold"  label="Total Balance"  value={fmt(balance)}   sub="All time"          subPositive={balance>=0}  decoration="◈" delay={0}   />
        <SummaryCard               label="Total Income"   value={fmt(income)}    sub="All transactions"  subPositive={true}        decoration="⬡" delay={80}  />
        <SummaryCard               label="Total Expenses" value={fmt(expense)}   sub="All transactions"  subPositive={false}       decoration="◎" delay={160} />
        <SummaryCard               label="Savings Rate"   value={`${savingsRate}%`} sub={`${fmt(income-expense)} saved`} subPositive={savingsRate>=0} decoration="△" delay={240} />
      </div>

      {/* Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:'1rem' }} className="charts-grid">
        <BalanceTrend />
        <SpendingBreakdown />
      </div>

      {/* Recent */}
      <RecentTransactions />

      <style>{`
        @media(max-width:1100px){ .summary-grid{grid-template-columns:repeat(2,1fr)!important;} }
        @media(max-width:700px) { .summary-grid{grid-template-columns:1fr!important;} }
        @media(max-width:800px) { .charts-grid{grid-template-columns:1fr!important;} }
      `}</style>
    </div>
  );
}
