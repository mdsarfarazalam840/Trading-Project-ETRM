import React from 'react';
import StatusBadge from './StatusBadge';
import './TradeCard.css';

const TradeCard = ({ trade, onMigrate, onView }) => {
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(value);
    };

    return (
        <div className="trade-card card fade-in">
            <div className="trade-card-header">
                <div className="trade-card-title-row">
                    <h3 className="trade-card-title">{trade.tradeId}</h3>
                    <StatusBadge status={trade.status} />
                </div>
                <p className="trade-card-type">{trade.tradeType}</p>
            </div>

            <div className="trade-card-body">
                <div className="trade-info-grid">
                    <div className="trade-info-item">
                        <span className="trade-info-label">Commodity</span>
                        <span className="trade-info-value">{trade.commodity}</span>
                    </div>

                    <div className="trade-info-item">
                        <span className="trade-info-label">Counterparty</span>
                        <span className="trade-info-value">{trade.counterparty}</span>
                    </div>

                    <div className="trade-info-item">
                        <span className="trade-info-label">Quantity</span>
                        <span className="trade-info-value">{trade.quantity.toLocaleString()}</span>
                    </div>

                    <div className="trade-info-item">
                        <span className="trade-info-label">Price</span>
                        <span className="trade-info-value">{formatCurrency(trade.price)}</span>
                    </div>

                    <div className="trade-info-item">
                        <span className="trade-info-label">Trade Date</span>
                        <span className="trade-info-value">{formatDate(trade.tradeDate)}</span>
                    </div>

                    <div className="trade-info-item">
                        <span className="trade-info-label">Source System</span>
                        <span className="trade-info-value">{trade.sourceSystem}</span>
                    </div>
                </div>

                {trade.targetSystem && (
                    <div className="trade-target-system">
                        <span className="trade-info-label">Target System:</span>
                        <span className="trade-info-value">{trade.targetSystem}</span>
                    </div>
                )}
            </div>

            <div className="trade-card-footer">
                <button className="btn btn-secondary btn-sm" onClick={() => onView(trade)}>
                    View Details
                </button>
                {trade.status === 'Pending' && (
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => onMigrate(trade)}
                    >
                        Migrate Trade
                    </button>
                )}
            </div>
        </div>
    );
};

export default TradeCard;
