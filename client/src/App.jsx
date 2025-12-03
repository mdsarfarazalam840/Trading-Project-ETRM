import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import TradesDashboard from './pages/TradesDashboard';
import AuditTrail from './pages/AuditTrail';
import MigrationFlow from './pages/MigrationFlow';
import Mappings from './pages/Mappings';
import './App.css';

const App = () => {
    const [currentPage, setCurrentPage] = useState('dashboard');

    // Simple router based on hash
    useEffect(() => {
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
                return <MigrationFlow />;
            case 'mappings':
                return <Mappings />;
            default:
                return <TradesDashboard />;
        }
    };

    return (
        <ThemeProvider>
            <ToastProvider>
                <div className="app">
                    <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
                    <main className="main-content">
                        {renderPage()}
                    </main>
                </div>
            </ToastProvider>
        </ThemeProvider>
    );
};

export default App;
