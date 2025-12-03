import React, { useState, useEffect } from 'react';
import { migrationsApi } from '../services/api';
import './AuditTrail.css';

const AuditTrail = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterTradeId, setFilterTradeId] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        fetchEvents();
    }, []);

    useEffect(() => {
        // Reset to first page when filter changes
        setCurrentPage(1);
    }, [filterTradeId]);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const response = await migrationsApi.getAllEvents();
            setEvents(response.data);
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredEvents = filterTradeId
        ? events.filter(event => event.tradeId.toLowerCase().includes(filterTradeId.toLowerCase()))
        : events;

    // Pagination calculations
    const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentEvents = filteredEvents.slice(startIndex, endIndex);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1); // Reset to first page
    };

    const getOperationIcon = (operation) => {
        switch (operation) {
            case 'Exported': return '📤';
            case 'Transformed': return '🔄';
            case 'Imported': return '📥';
            case 'ValidationFailed': return '⚠️';
            case 'RollbackCompleted': return '↩️';
            default: return '•';
        }
    };

    const getOperationColor = (operation) => {
        switch (operation) {
            case 'Exported': return 'operation-export';
            case 'Transformed': return 'operation-transform';
            case 'Imported': return 'operation-import';
            case 'ValidationFailed': return 'operation-failed';
            case 'RollbackCompleted': return 'operation-rollback';
            default: return '';
        }
    };

    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="page">
            <div className="container">
                <div className="audit-header">
                    <div>
                        <h1 className="page-title">Audit Trail</h1>
                        <p className="page-subtitle">Complete history of all migration events</p>
                    </div>
                    <button className="btn btn-secondary" onClick={fetchEvents}>
                        🔄 Refresh
                    </button>
                </div>

                <div className="audit-controls">
                    <div className="audit-filter">
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Filter by Trade ID..."
                            value={filterTradeId}
                            onChange={(e) => setFilterTradeId(e.target.value)}
                        />
                    </div>

                    {filteredEvents.length > 0 && (
                        <div className="page-size-selector">
                            <label>Show:</label>
                            <select
                                className="form-input"
                                value={itemsPerPage}
                                onChange={handleItemsPerPageChange}
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                            <span>entries</span>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading audit events...</p>
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="empty-state card">
                        <h3>No audit events found</h3>
                        <p>Migration events will appear here once trades are migrated</p>
                    </div>
                ) : (
                    <>
                        <div className="timeline">
                            {currentEvents.map((event, index) => (
                                <div key={event.id || index} className="timeline-item fade-in">
                                    <div className="timeline-marker">
                                        <span className={`timeline-icon ${getOperationColor(event.operation)}`}>
                                            {getOperationIcon(event.operation)}
                                        </span>
                                    </div>
                                    <div className="timeline-content card">
                                        <div className="event-header">
                                            <div>
                                                <h3 className="event-operation">{event.operation}</h3>
                                                <p className="event-trade-id">Trade: {event.tradeId}</p>
                                            </div>
                                            <div className="event-status">
                                                <span className={`badge ${event.status === 'Success' ? 'badge-migrated' : 'badge-failed'}`}>
                                                    {event.status}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="event-details">
                                            <p className="event-detail-item">
                                                <strong>Timestamp:</strong> {formatTimestamp(event.timestamp)}
                                            </p>
                                            <p className="event-detail-item">
                                                <strong>User:</strong> {event.user}
                                            </p>
                                            {event.details && (
                                                <p className="event-detail-item">
                                                    <strong>Details:</strong> {event.details}
                                                </p>
                                            )}
                                            {event.errorMessage && (
                                                <p className="event-error">
                                                    <strong>Error:</strong> {event.errorMessage}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="pagination-container">
                                <div className="pagination-info">
                                    Showing {startIndex + 1} to {Math.min(endIndex, filteredEvents.length)} of {filteredEvents.length} entries
                                </div>
                                <div className="pagination-controls">
                                    <button
                                        className="btn btn-sm btn-secondary"
                                        onClick={() => handlePageChange(1)}
                                        disabled={currentPage === 1}
                                    >
                                        First
                                    </button>
                                    <button
                                        className="btn btn-sm btn-secondary"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </button>
                                    <div className="page-numbers">
                                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                                            .filter(page => {
                                                // Show first, last, current, and 2 pages around current
                                                return page === 1 ||
                                                    page === totalPages ||
                                                    Math.abs(page - currentPage) <= 2;
                                            })
                                            .map((page, index, array) => {
                                                // Add ellipsis if there's a gap
                                                const showEllipsisBefore = index > 0 && page - array[index - 1] > 1;
                                                return (
                                                    <React.Fragment key={page}>
                                                        {showEllipsisBefore && <span className="page-ellipsis">...</span>}
                                                        <button
                                                            className={`btn btn-sm ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                                                            onClick={() => handlePageChange(page)}
                                                        >
                                                            {page}
                                                        </button>
                                                    </React.Fragment>
                                                );
                                            })}
                                    </div>
                                    <button
                                        className="btn btn-sm btn-secondary"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </button>
                                    <button
                                        className="btn btn-sm btn-secondary"
                                        onClick={() => handlePageChange(totalPages)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Last
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default AuditTrail;
