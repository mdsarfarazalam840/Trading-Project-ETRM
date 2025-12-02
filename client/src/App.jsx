import React from 'react';
import Navbar from './components/Navbar';
import TradesDashboard from './pages/TradesDashboard';
import AuditTrail from './pages/AuditTrail';
import './App.css';

const App = () => {
    const [currentPage, setCurrentPage] = React.useState('dashboard');

    // Simple router based on hash
    React.useEffect(() => {
        const handleHashChange = () => {
            const path = window.location.hash.slice(1) || 'dashboard';
            setCurrentPage(path);
        };

        window.addEventListener('hashchange', handleHashChange);
        handleHashChange();

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <TradesDashboard />;
            case 'audit':
                return <AuditTrail />;
            case 'migration-flow':
                return (
                    <div className="page">
                        <div className="container">
                            <div className="placeholder-page card">
                                <h1>🔄 Migration Flow</h1>
                                <p>Visual migration workflow will be displayed here.</p>
                                <p>This feature shows the step-by-step process of migrating trades from source to target systems.</p>
                            </div>
                        </div>
                    </div>
                );
            case 'mappings':
                return (
                    <div className="page">
                        <div className="container">
                            <div className="placeholder-page card">
                                <h1>🗺️ Trade Mappings</h1>
                                <p>Field mapping configuration will be displayed here.</p>
                                <p>Define how fields from the source system map to the target system.</p>
                            </div>
                        </div>
                    </div>
                );
            default:
                return <TradesDashboard />;
        }
    };

    return (
        <div className="app">
            <Navbar />
            {renderPage()}
        </div>
    );
};

export default App;
