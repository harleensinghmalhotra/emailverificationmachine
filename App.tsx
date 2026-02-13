import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import SingleVerify from './pages/SingleVerify';
import BulkVerify from './pages/BulkVerify';
import Settings from './pages/Settings';

const App: React.FC = () => {
  const [page, setPage] = useState('dashboard');

  useEffect(() => {
    // Basic hash routing handler
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) setPage(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Init
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (p: string) => {
    window.location.hash = p;
    setPage(p);
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />;
      case 'single': return <SingleVerify />;
      case 'bulk': return <BulkVerify />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={page} onNavigate={navigate}>
      {renderPage()}
    </Layout>
  );
};

export default App;