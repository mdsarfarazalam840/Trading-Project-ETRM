import React, { useState, useEffect } from 'react';
import { migrationsApi } from '../services/api';
import './MigrationFlow.css';

const MigrationFlow = () => {
    const [recentMigrations, setRecentMigrations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecentMigrations();
    }, []);

    const fetchRecentMigrations = async () => {
        try {
            setLoading(true);
            const response = await migrationsApi.getAllEvents();
            // Get unique trade migrations (latest 5)
            const uniqueTrades = {};
            response.data.forEach(event => {
                if (!uniqueTrades[event.tradeId]) {
                    uniqueTrades[event.tradeId] = {
                        tradeId: event.tradeId,
                        status: event.status,
                        timestamp: event.timestamp
                    };
                }
            });
            setRecentMigrations(Object.values(uniqueTrades).slice(0, 5));
        } catch (error) {
            console.error('Error fetching migrations:', error);
        } finally {
            setLoading(false);
        }
    };

    const migrationSteps = [
        { id: 1, name: 'Export', icon: '📤', description: 'Extract data from source system' },
        { id: 2, name: 'Transform', icon: '🔄', description: 'Apply mapping rules and transformations' },
        { id: 3, name: 'Validate', icon: '✓', description: 'Verify data integrity and compliance' },
        { id: 4, name: 'Import', icon: '📥', description: 'Load data into target system' }
    ];

    return (
        <div className="page">
            <div className="container">
                <div className="migration-header">
                    <div>
                        <h1 className="page-title">Migration Flow</h1>
                        <p className="page-subtitle">Visual workflow of the trade migration process</p>
                    </div>
                </div>

                {/* Visual Workflow Diagram */}
                <div className="workflow-diagram card">
                    <h2 className="workflow-title">Migration Workflow</h2>
                    <div className="workflow-steps">
                        <div className="workflow-step source">
                            <div className="step-icon">🏢</div>
                            <div className="step-label">Source System</div>
                            <div className="step-desc">ETRM-A, SAP, etc.</div>
                        </div>

                        {migrationSteps.map((step, index) => (
                            <React.Fragment key={step.id}>
                                <div className="workflow-arrow">→</div>
                                <div className="workflow-step">
                                    <div className="step-number">{step.id}</div>
                                    <div className="step-icon">{step.icon}</div>
                                    <div className="step-label">{step.name}</div>
                                    <div className="step-desc">{step.description}</div>
                                </div>
                            </React.Fragment>
                        ))}

                        <div className="workflow-arrow">→</div>
                        <div className="workflow-step target">
                            <div className="step-icon">🎯</div>
                            <div className="step-label">Target System</div>
                            <div className="step-desc">ETRM-B, Oracle, etc.</div>
                        </div>
                    </div>
                </div>

                {/* Migration Details */}
                <div className="migration-details-grid grid grid-2">
                    <div className="card">
                        <h3 className="card-title">Migration Steps Explained</h3>
                        <div className="steps-list">
                            {migrationSteps.map(step => (
                                <div key={step.id} className="step-item">
                                    <div className="step-item-header">
                                        <span className="step-item-icon">{step.icon}</span>
                                        <h4>{step.id}. {step.name}</h4>
                                    </div>
                                    <p className="step-item-desc">{step.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <h3 className="card-title">Recent Migrations</h3>
                        {loading ? (
                            <div className="loading-container">
                                <div className="spinner"></div>
                                <p>Loading...</p>
                            </div>
                        ) : recentMigrations.length === 0 ? (
                            <div className="empty-state-small">
                                <p>No migrations yet</p>
                            </div>
                        ) : (
                            <div className="recent-migrations-list">
                                {recentMigrations.map((migration, index) => (
                                    <div key={index} className="migration-item">
                                        <div className="migration-item-id">
                                            <strong>Trade:</strong> {migration.tradeId}
                                        </div>
                                        <div className="migration-item-status">
                                            <span className={`badge ${migration.status === 'Success' ? 'badge-migrated' : 'badge-failed'}`}>
                                                {migration.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Process Information */}
                <div className="card">
                    <h3 className="card-title">Migration Process Overview</h3>
                    <div className="process-info">
                        <p>
                            The Trade Migration System automates the complex process of moving trade data
                            between different ETRM (Energy Trading and Risk Management) systems. Each migration
                            follows a structured four-step workflow to ensure data integrity and system compatibility.
                        </p>
                        <div className="info-grid">
                            <div className="info-item">
                                <h4>🔒 Data Security</h4>
                                <p>All data is encrypted during transfer and validated at each step</p>
                            </div>
                            <div className="info-item">
                                <h4>📊 Audit Trail</h4>
                                <p>Complete logging of all migration events for compliance</p>
                            </div>
                            <div className="info-item">
                                <h4>↩️ Rollback Support</h4>
                                <p>Automatic rollback capabilities if validation fails</p>
                            </div>
                            <div className="info-item">
                                <h4>⚡ Real-time Monitoring</h4>
                                <p>Track migration progress and status in real-time</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MigrationFlow;
