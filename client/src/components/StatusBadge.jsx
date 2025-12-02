import React from 'react';
import './StatusBadge.css';

const StatusBadge = ({ status }) => {
    const getStatusInfo = (status) => {
        switch (status?.toLowerCase()) {
            case 'pending':
                return { className: 'badge-pending', icon: '⏳', text: 'Pending' };
            case 'migrated':
                return { className: 'badge-migrated', icon: '✓', text: 'Migrated' };
            case 'failed':
                return { className: 'badge-failed', icon: '✗', text: 'Failed' };
            default:
                return { className: 'badge-pending', icon: '?', text: status };
        }
    };

    const info = getStatusInfo(status);

    return (
        <span className={`badge ${info.className}`}>
            <span className="badge-icon">{info.icon}</span>
            {info.text}
        </span>
    );
};

export default StatusBadge;
