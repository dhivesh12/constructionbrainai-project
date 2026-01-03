import { useState } from 'react';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'dashboard'>('landing');

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
    >
      {currentPage === 'landing' ? (
        <Landing onGetStarted={() => setCurrentPage('dashboard')} />
      ) : (
        <Dashboard />
      )}
    </Layout>
  );
}

export default App;
