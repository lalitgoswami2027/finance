import React, { useEffect } from 'react';
import useStore from './store/useStore';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import DashboardPage from './components/dashboard/DashboardPage';
import TransactionsList from './components/transactions/TransactionsList';
import InsightsPage from './components/insights/InsightsPage';

function exportCSV(getFilteredTransactions) {
  const filtered = getFilteredTransactions();
  const rows = [
    ['Date','Description','Category','Type','Amount (INR)'],
    ...filtered.map(t => [t.date, `"${t.description}"`, t.category, t.type, t.amount]),
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finio-export-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const { activePage, theme, getFilteredTransactions } = useStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />

      <div style={{
        flex: 1,
        marginLeft: 'var(--sidebar)',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        transition: 'margin-left var(--t-slow)',
      }} className="main-area">
        <Topbar onExport={() => exportCSV(getFilteredTransactions)} />

        <main style={{ flex: 1, padding: '1.75rem', overflowY: 'auto' }}>
          {activePage === 'dashboard'    && <DashboardPage />}
          {activePage === 'transactions' && <TransactionsList />}
          {activePage === 'insights'     && <InsightsPage />}
        </main>
      </div>

      <style>{`
        @media (max-width: 900px) { .main-area { margin-left: 0 !important; } }
        @media (max-width: 640px) { main { padding: 1rem !important; } }
      `}</style>
    </div>
  );
}
