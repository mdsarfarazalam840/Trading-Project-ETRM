import React, { useState, useEffect } from 'react';
import { tradesApi } from '../services/api';
import TradeCard from '../components/TradeCard';
import './TradesDashboard.css';

const TradesDashboard = () => {
    const [trades, setTrades] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [showNewTradeModal, setShowNewTradeModal] = useState(false);
    const [showMigrateModal, setShowMigrateModal] = useState(false);
    const [selectedTrade, setSelectedTrade] = useState(null);

    useEffect(() => {
        fetchData();
    }, [filter]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const filterStatus = filter === 'all' ? null : filter;
            const [tradesResponse, statsResponse] = await Promise.all([
                tradesApi.getAll(filterStatus),
                tradesApi.getStatistics()
            ]);
            setTrades(tradesResponse.data);
            setStatistics(statsResponse.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMigrate = async (trade) => {
        setSelectedTrade(trade);
        setShowMigrateModal(true);
    };

    const handleMigrateConfirm = async () => {
        if (!selectedTrade) return;

        const targetSystem = document.getElementById('target-system').value;
        if (!targetSystem) {
            alert('Please enter a target system');
            return;
        }

        try {
            await tradesApi.migrate(selectedTrade.id, targetSystem);
            setShowMigrateModal(false);
            setSelectedTrade(null);
            fetchData();
            alert('Trade migration initiated successfully!');
        } catch (error) {
            console.error('Error migrating trade:', error);
            alert('Failed to initiate migration');
        }
    };

    const handleNewTrade = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        const newTrade = {
            tradeId: formData.get('tradeId'),
            tradeType: formData.get('tradeType'),
            commodity: formData.get('commodity'),
            counterparty: formData.get('counterparty'),
            quantity: parseFloat(formData.get('quantity')),
            price: parseFloat(formData.get('price')),
            tradeDate: new Date(formData.get('tradeDate')).toISOString(),
            sourceSystem: formData.get('sourceSystem'),
            status: 'Pending'
        };

        try {
            await tradesApi.create(newTrade);
            setShowNewTradeModal(false);
            fetchData();
            e.target.reset();
        } catch (error) {
            console.error('Error creating trade:', error);
            alert('Failed to create trade');
        }
    };

    return (
        <div className="page">
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <h1 className="page-title">Trades Dashboard</h1>
                        <p className="page-subtitle">Manage and monitor trade migrations</p>
                    </div>
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={() => setShowNewTradeModal(true)}
                    >
                        + New Trade
                    </button>
                </div>

                {/* Statistics Cards */}
                {statistics && (
                    <div className="stats-grid grid grid-4">
                        <div className="stat-card card">
                            <div className="stat-icon stat-icon-primary">📊</div>
                            <div className="stat-content">
                                <p className="stat-label">Total Trades</p>
                                <h2 className="stat-value">{statistics.total}</h2>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon stat-icon-pending">⏳</div>
                            <div className="stat-content">
                                <p className="stat-label">Pending</p>
                                <h2 className="stat-value">{statistics.pending}</h2>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon stat-icon-success">✓</div>
                            <div className="stat-content">
                                <p className="stat-label">Migrated</p>
                                <h2 className="stat-value">{statistics.migrated}</h2>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon stat-icon-error">✗</div>
                            <div className="stat-content">
                                <p className="stat-label">Failed</p>
                                <h2 className="stat-value">{statistics.failed}</h2>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filter Tabs */}
                <div className="filter-tabs">
                    <button
                        className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All Trades
                    </button>
                    <button
                        className={`filter-tab ${filter === 'Pending' ? 'active' : ''}`}
                        onClick={() => setFilter('Pending')}
                    >
                        Pending
                    </button>
                    <button
                        className={`filter-tab ${filter === 'Migrated' ? 'active' : ''}`}
                        onClick={() => setFilter('Migrated')}
                    >
                        Migrated
                    </button>
                    <button
                        className={`filter-tab ${filter === 'Failed' ? 'active' : ''}`}
                        onClick={() => setFilter('Failed')}
                    >
                        Failed
                    </button>
                </div>

                {/* Trades Grid */}
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading trades...</p>
                    </div>
                ) : trades.length === 0 ? (
                    <div className="empty-state card">
                        <h3>No trades found</h3>
                        <p>Create a new trade to get started</p>
                        <button className="btn btn-primary" onClick={() => setShowNewTradeModal(true)}>
                            + Create First Trade
                        </button>
                    </div>
                ) : (
                    <div className="trades-grid grid grid-3">
                        {trades.map((trade) => (
                            <TradeCard
                                key={trade.id}
                                trade={trade}
                                onMigrate={handleMigrate}
                                onView={(t) => alert(`Trade Details: ${JSON.stringify(t, null, 2)}`)}
                            />
                        ))}
                    </div>
                )}

                {/* New Trade Modal */}
                {showNewTradeModal && (
                    <div className="modal-overlay" onClick={() => setShowNewTradeModal(false)}>
                        <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Create New Trade</h2>
                                <button className="modal-close" onClick={() => setShowNewTradeModal(false)}>
                                    ✕
                                </button>
                            </div>
                            <form onSubmit={handleNewTrade}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Trade ID</label>
                                        <input className="form-input" name="tradeId" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Trade Type</label>
                                        <input className="form-input" name="tradeType" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Commodity</label>
                                        <input className="form-input" name="commodity" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Counterparty</label>
                                        <input className="form-input" name="counterparty" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Quantity</label>
                                        <input className="form-input" name="quantity" type="number" step="0.01" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Price</label>
                                        <input className="form-input" name="price" type="number" step="0.01" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Trade Date</label>
                                        <input className="form-input" name="tradeDate" type="date" required />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Source System</label>
                                        <input className="form-input" name="sourceSystem" required />
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowNewTradeModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Create Trade
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Migrate Modal */}
                {showMigrateModal && selectedTrade && (
                    <div className="modal-overlay" onClick={() => setShowMigrateModal(false)}>
                        <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Migrate Trade</h2>
                                <button className="modal-close" onClick={() => setShowMigrateModal(false)}>
                                    ✕
                                </button>
                            </div>
                            <div className="modal-body">
                                <p>Migrate trade <strong>{selectedTrade.tradeId}</strong> to target system:</p>
                                <div className="form-group">
                                    <label className="form-label">Target System</label>
                                    <input
                                        id="target-system"
                                        className="form-input"
                                        placeholder="e.g., ETRM-B, SAP, Oracle"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button className="btn btn-secondary" onClick={() => setShowMigrateModal(false)}>
                                    Cancel
                                </button>
                                <button className="btn btn-success" onClick={handleMigrateConfirm}>
                                    Start Migration
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TradesDashboard;
