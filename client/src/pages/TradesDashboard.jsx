import React, { useState, useEffect } from 'react';
import { tradesApi, migrationsApi } from '../services/api';
import TradeCard from '../components/TradeCard';
import TradeDetailsModal from '../components/TradeDetailsModal';
import { useToast } from '../context/ToastContext';
import './TradesDashboard.css';

const TradesDashboard = () => {
    const [trades, setTrades] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [showNewTradeModal, setShowNewTradeModal] = useState(false);
    const [showMigrateModal, setShowMigrateModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedTrade, setSelectedTrade] = useState(null);
    const [mappings, setMappings] = useState([]);
    const [selectedSourceSystem, setSelectedSourceSystem] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const tradesGridRef = React.useRef(null);

    const { showSuccess, showError } = useToast();

    useEffect(() => {
        fetchData();
        fetchMappings();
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
            showError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const fetchMappings = async () => {
        try {
            const response = await migrationsApi.getAllMappings();
            setMappings(response.data);
        } catch (error) {
            console.error('Error fetching mappings:', error);
        }
    };

    const handleMigrate = async (trade) => {
        setSelectedTrade(trade);
        setShowMigrateModal(true);
    };

    const handleViewDetails = (trade) => {
        setSelectedTrade(trade);
        setShowDetailsModal(true);
    };

    const handleMigrateConfirm = async () => {
        if (!selectedTrade) return;

        const targetSystem = document.getElementById('target-system').value;
        if (!targetSystem) {
            showError('Please enter a target system');
            return;
        }

        try {
            await tradesApi.migrate(selectedTrade.id || selectedTrade.Id, targetSystem);
            setShowMigrateModal(false);
            setSelectedTrade(null);
            fetchData();
            showSuccess('Trade migration initiated successfully!');
        } catch (error) {
            console.error('Error migrating trade:', error);
            showError('Failed to initiate migration');
        }
    };

    const handleNewTrade = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        const newTrade = {
            TradeId: formData.get('tradeId'),
            TradeType: formData.get('tradeType'),
            Commodity: formData.get('commodity'),
            Counterparty: formData.get('counterparty'),
            Quantity: parseFloat(formData.get('quantity')),
            Price: parseFloat(formData.get('price')),
            TradeDate: new Date(formData.get('tradeDate')).toISOString(),
            SourceSystem: formData.get('sourceSystem'),
            Status: 0  // 0 = Pending, 1 = Migrated, 2 = Failed
        };

        try {
            await tradesApi.create(newTrade);
            setShowNewTradeModal(false);
            fetchData();
            e.target.reset();
            showSuccess('Trade created successfully');
        } catch (error) {
            console.error('Error creating trade:', error);
            showError('Failed to create trade');
        }
    };

    // Handle stat card click with filter and scroll
    const handleStatCardClick = (filterValue) => {
        setFilter(filterValue);
        // Scroll to trades grid after a short delay to allow state to update
        setTimeout(() => {
            tradesGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    // Get unique source systems from mappings
    const sourceSystems = [...new Set(mappings
        .map(m => m.sourceSystem || m.SourceSystem)
        .filter(s => s && s.trim().length > 0)
    )];

    // Pagination logic
    const filteredTrades = trades;
    const totalPages = Math.ceil(filteredTrades.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedTrades = filteredTrades.slice(startIndex, endIndex);

    // Reset to page 1 when filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [filter]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        tradesGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handlePageSizeChange = (e) => {
        setItemsPerPage(parseInt(e.target.value));
        setCurrentPage(1);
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

                {/* Statistics Cards - Now Clickable Filters */}
                {statistics && (
                    <div className="stats-grid grid grid-4">
                        <div
                            className={`stat-card card stat-card-clickable ${filter === 'all' ? 'stat-card-active' : ''}`}
                            onClick={() => handleStatCardClick('all')}
                        >
                            <div className="stat-icon stat-icon-primary">📊</div>
                            <div className="stat-content">
                                <p className="stat-label">Total Trades</p>
                                <h2 className="stat-value">{statistics.total}</h2>
                            </div>
                        </div>

                        <div
                            className={`stat-card card stat-card-clickable ${filter === 'Pending' ? 'stat-card-active' : ''}`}
                            onClick={() => handleStatCardClick('Pending')}
                        >
                            <div className="stat-icon stat-icon-pending">⏳</div>
                            <div className="stat-content">
                                <p className="stat-label">Pending</p>
                                <h2 className="stat-value">{statistics.pending}</h2>
                            </div>
                        </div>

                        <div
                            className={`stat-card card stat-card-clickable ${filter === 'Migrated' ? 'stat-card-active' : ''}`}
                            onClick={() => handleStatCardClick('Migrated')}
                        >
                            <div className="stat-icon stat-icon-success">✓</div>
                            <div className="stat-content">
                                <p className="stat-label">Migrated</p>
                                <h2 className="stat-value">{statistics.migrated}</h2>
                            </div>
                        </div>

                        <div
                            className={`stat-card card stat-card-clickable ${filter === 'Failed' ? 'stat-card-active' : ''}`}
                            onClick={() => handleStatCardClick('Failed')}
                        >
                            <div className="stat-icon stat-icon-error">✗</div>
                            <div className="stat-content">
                                <p className="stat-label">Failed</p>
                                <h2 className="stat-value">{statistics.failed}</h2>
                            </div>
                        </div>
                    </div>
                )}

                {/* Trades Grid */}
                <div ref={tradesGridRef}>
                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner"></div>
                            <p>Loading trades...</p>
                        </div>
                    ) : filteredTrades.length === 0 ? (
                        <div className="empty-state card">
                            <h3>No trades found</h3>
                            <p>{filter === 'all' ? 'Create your first trade to get started' : `No ${filter.toLowerCase()} trades found`}</p>
                        </div>
                    ) : (
                        <>
                            <div className="pagination-header">
                                <div className="pagination-info">
                                    Showing {startIndex + 1}-{Math.min(endIndex, filteredTrades.length)} of {filteredTrades.length} trades
                                </div>
                                <div className="page-size-selector">
                                    <label htmlFor="pageSize">Per page:</label>
                                    <select id="pageSize" value={itemsPerPage} onChange={handlePageSizeChange} className="form-input">
                                        <option value="10">10</option>
                                        <option value="20">20</option>
                                        <option value="50">50</option>
                                    </select>
                                </div>
                            </div>
                            <div className="trades-grid grid grid-3">
                                {paginatedTrades.map((trade) => (
                                    <TradeCard
                                        key={trade.Id || trade.id}
                                        trade={trade}
                                        onMigrate={handleMigrate}
                                        onView={handleViewDetails}
                                    />
                                ))}
                            </div>
                            {totalPages > 1 && (
                                <div className="pagination-controls">
                                    <button
                                        className="pagination-btn"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        ← Previous
                                    </button>
                                    <div className="pagination-numbers">
                                        {[...Array(totalPages)].map((_, i) => {
                                            const page = i + 1;
                                            if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                                                return (
                                                    <button
                                                        key={page}
                                                        className={`pagination-number ${currentPage === page ? 'active' : ''}`}
                                                        onClick={() => handlePageChange(page)}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            } else if (page === currentPage - 2 || page === currentPage + 2) {
                                                return <span key={page} className="pagination-ellipsis">...</span>;
                                            }
                                            return null;
                                        })}
                                    </div>
                                    <button
                                        className="pagination-btn"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next →
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* New Trade Modal */}
                {showNewTradeModal && (
                    <div className="modal-overlay" onClick={() => setShowNewTradeModal(false)}>
                        <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <div>
                                    <h2>Create New Trade</h2>
                                    <p className="modal-subtitle">
                                        Configure mappings in <a href="#mappings" onClick={() => setShowNewTradeModal(false)}>Mappings Page</a>
                                    </p>
                                </div>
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
                                        {sourceSystems.length > 0 ? (
                                            <select
                                                className="form-input"
                                                name="sourceSystem"
                                                required
                                                onChange={(e) => {
                                                    // Force re-render or update state if needed to show mappings
                                                    // For now, we can just use a local state if we want to be reactive
                                                    // But since we are using uncontrolled form, we might need to change this to controlled
                                                    // or just use a ref/state for this specific field to trigger the mapping display
                                                    const val = e.target.value;
                                                    // We'll handle this by adding a state for selectedSourceSystem in the component
                                                    setSelectedSourceSystem(val);
                                                }}
                                            >
                                                <option value="">Select Source System</option>
                                                {sourceSystems.map(sys => (
                                                    <option key={sys} value={sys}>{sys}</option>
                                                ))}
                                                <option value="Other">Other...</option>
                                            </select>
                                        ) : (
                                            <input
                                                className="form-input"
                                                name="sourceSystem"
                                                required
                                                placeholder="e.g. ETRM-A"
                                                onChange={(e) => setSelectedSourceSystem(e.target.value)}
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Field Requirements Section */}
                                {selectedSourceSystem && selectedSourceSystem !== 'Other' && (
                                    <div className="field-requirements">
                                        <h3 className="requirements-title">Field Requirements for {selectedSourceSystem}</h3>
                                        <div className="requirements-table-wrapper">
                                            <table className="requirements-table">
                                                <thead>
                                                    <tr>
                                                        <th>Source Field</th>
                                                        <th>Target Field</th>
                                                        <th>Type</th>
                                                        <th>Required</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {mappings
                                                        .filter(m => (m.sourceSystem || m.SourceSystem) === selectedSourceSystem)
                                                        .map((m, idx) => (
                                                            <tr key={idx}>
                                                                <td>{m.sourceField || m.SourceField}</td>
                                                                <td>{m.targetField || m.TargetField}</td>
                                                                <td><span className="data-type-badge">{m.dataType || m.DataType || 'String'}</span></td>
                                                                <td>
                                                                    {(m.isMandatory || m.IsMandatory) ? (
                                                                        <span className="status-badge status-failed">Yes</span>
                                                                    ) : (
                                                                        <span className="status-badge status-pending">No</span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    {mappings.filter(m => (m.sourceSystem || m.SourceSystem) === selectedSourceSystem).length === 0 && (
                                                        <tr>
                                                            <td colSpan="4" className="text-center">No specific mappings defined for this system.</td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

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
                                <p>Migrate trade <strong>{selectedTrade.tradeId || selectedTrade.TradeId}</strong> to target system:</p>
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

                {/* Trade Details Modal */}
                {showDetailsModal && selectedTrade && (
                    <TradeDetailsModal
                        trade={selectedTrade}
                        onClose={() => {
                            setShowDetailsModal(false);
                            setSelectedTrade(null);
                        }}
                    />
                )}
            </div>
        </div>
    );
};

export default TradesDashboard;
