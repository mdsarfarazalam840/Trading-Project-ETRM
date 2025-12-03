import React from 'react';
import './TradeDetailsModal.css';

const TradeDetailsModal = ({ trade, onClose }) => {
    if (!trade) return null;

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const getStatusClass = (status) => {
        switch (String(status).toLowerCase()) {
            case 'migrated': return 'status-migrated';
            case 'failed': return 'status-failed';
            default: return 'status-pending';
        }
    };

    return (
        <div className="trade-details-modal-overlay" onClick={onClose}>
            <div className="trade-details-modal" onClick={e => e.stopPropagation()}>
                <div className="trade-details-header">
                    <h2>Trade Details</h2>
                    <button className="trade-details-close" onClick={onClose}>&times;</button>
                </div>

                <div className="trade-details-content">
                    <div className="details-grid">
                        <div className="detail-item">
                            <span className="detail-label">Trade ID</span>
                            <span className="detail-value">{trade.tradeId || trade.TradeId}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Status</span>
                            <span className={`detail-value ${getStatusClass(trade.status || trade.Status)}`}>
                                {trade.status || trade.Status}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Type</span>
                            <span className="detail-value">{trade.tradeType || trade.TradeType}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Commodity</span>
                            <span className="detail-value">{trade.commodity || trade.Commodity}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Counterparty</span>
                            <span className="detail-value">{trade.counterparty || trade.Counterparty}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Source System</span>
                            <span className="detail-value">{trade.sourceSystem || trade.SourceSystem}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Quantity</span>
                            <span className="detail-value">{trade.quantity || trade.Quantity}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Price</span>
                            <span className="detail-value">{formatCurrency(trade.price || trade.Price)}</span>
                        </div>

                        <div className="detail-item detail-full-width">
                            <span className="detail-label">Trade Date</span>
                            <span className="detail-value">{formatDate(trade.tradeDate || trade.TradeDate)}</span>
                        </div>

                        {(trade.targetSystem || trade.TargetSystem) && (
                            <div className="detail-item detail-full-width">
                                <span className="detail-label">Target System</span>
                                <span className="detail-value">{trade.targetSystem || trade.TargetSystem}</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="trade-details-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
};

export default TradeDetailsModal;
