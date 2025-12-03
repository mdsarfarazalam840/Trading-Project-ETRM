import React, { useState, useEffect } from 'react';
import { migrationsApi } from '../services/api';
import './Mappings.css';

const Mappings = () => {
    const [mappings, setMappings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingMapping, setEditingMapping] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        fetchMappings();
    }, []);

    const fetchMappings = async () => {
        try {
            setLoading(true);
            const response = await migrationsApi.getAllMappings();
            setMappings(response.data);
        } catch (error) {
            console.error('Error fetching mappings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMapping = () => {
        setEditingMapping(null);
        setShowModal(true);
    };

    const handleEditMapping = (mapping) => {
        setEditingMapping(mapping);
        setShowModal(true);
    };

    const handleDeleteMapping = async (id) => {
        if (!confirm('Are you sure you want to delete this mapping?')) return;

        try {
            await migrationsApi.deleteMapping(id);
            fetchMappings();
        } catch (error) {
            console.error('Error deleting mapping:', error);
            alert('Failed to delete mapping');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        const mapping = {
            sourceSystem: formData.get('sourceSystem'),
            sourceField: formData.get('sourceField'),
            targetSystem: formData.get('targetSystem'),
            targetField: formData.get('targetField'),
            transformationRule: formData.get('transformationRule') || 'Direct Copy',
            dataType: formData.get('dataType') || 'String',
            isMandatory: formData.get('isMandatory') === 'on'
        };

        try {
            if (editingMapping) {
                await migrationsApi.updateMapping(editingMapping.Id, mapping);
            } else {
                await migrationsApi.createMapping(mapping);
            }
            setShowModal(false);
            fetchMappings();
        } catch (error) {
            console.error('Error saving mapping:', error);
            alert('Failed to save mapping');
        }
    };

    // Pagination logic
    const totalPages = Math.ceil(mappings.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedMappings = mappings.slice(startIndex, endIndex);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePageSizeChange = (e) => {
        setItemsPerPage(parseInt(e.target.value));
        setCurrentPage(1);
    };

    return (
        <div className="page">
            <div className="container">
                <div className="mappings-header">
                    <div>
                        <h1 className="page-title">Field Mappings</h1>
                        <p className="page-subtitle">Configure field mappings between source and target systems</p>
                    </div>
                    <button className="btn btn-primary btn-lg" onClick={handleAddMapping}>
                        + Add Mapping
                    </button>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading mappings...</p>
                    </div>
                ) : mappings.length === 0 ? (
                    <div className="empty-state card">
                        <h3>No mappings configured</h3>
                        <p>Create your first field mapping to define how data is transferred between systems</p>
                        <button className="btn btn-primary" onClick={handleAddMapping}>
                            + Create First Mapping
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="pagination-header">
                            <div className="pagination-info">
                                Showing {startIndex + 1}-{Math.min(endIndex, mappings.length)} of {mappings.length} mappings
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
                        <div className="card mappings-table-container">
                            <div className="table-wrapper">
                                <table className="mappings-table">
                                    <thead>
                                        <tr>
                                            <th>Source System</th>
                                            <th>Source Field</th>
                                            <th className="arrow-col">→</th>
                                            <th>Target System</th>
                                            <th>Target Field</th>
                                            <th>Transformation</th>
                                            <th>Data Type</th>
                                            <th>Mandatory</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedMappings.map((mapping) => (
                                            <tr key={mapping.Id} className="mapping-row">
                                                <td>
                                                    <span className="system-badge source">{mapping.sourceSystem}</span>
                                                </td>
                                                <td className="field-name">{mapping.sourceField}</td>
                                                <td className="arrow-col">
                                                    <span className="mapping-arrow">→</span>
                                                </td>
                                                <td>
                                                    <span className="system-badge target">{mapping.targetSystem}</span>
                                                </td>
                                                <td className="field-name">{mapping.targetField}</td>
                                                <td>
                                                    <span className="transformation-rule">{mapping.transformationRule}</span>
                                                </td>
                                                <td>
                                                    <span className="data-type">{mapping.dataType}</span>
                                                </td>
                                                <td>
                                                    {mapping.isMandatory ? (
                                                        <span className="mandatory-yes">✓</span>
                                                    ) : (
                                                        <span className="mandatory-no">—</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button
                                                            className="btn btn-sm btn-secondary"
                                                            onClick={() => handleEditMapping(mapping)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="btn btn-sm"
                                                            style={{ background: 'var(--color-error)', color: 'white' }}
                                                            onClick={() => handleDeleteMapping(mapping.Id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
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

                {/* Add/Edit Mapping Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingMapping ? 'Edit Mapping' : 'Add New Mapping'}</h2>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    ✕
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Source System</label>
                                        <input
                                            className="form-input"
                                            name="sourceSystem"
                                            defaultValue={editingMapping?.sourceSystem}
                                            placeholder="e.g., ETRM-A, SAP"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Source Field</label>
                                        <input
                                            className="form-input"
                                            name="sourceField"
                                            defaultValue={editingMapping?.sourceField}
                                            placeholder="e.g., trade_id, counterparty"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Target System</label>
                                        <input
                                            className="form-input"
                                            name="targetSystem"
                                            defaultValue={editingMapping?.targetSystem}
                                            placeholder="e.g., ETRM-B, Oracle"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Target Field</label>
                                        <input
                                            className="form-input"
                                            name="targetField"
                                            defaultValue={editingMapping?.targetField}
                                            placeholder="e.g., tradeId, cp_name"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Transformation Rule</label>
                                        <select
                                            className="form-input"
                                            name="transformationRule"
                                            defaultValue={editingMapping?.transformationRule || 'Direct Copy'}
                                        >
                                            <option value="Direct Copy">Direct Copy</option>
                                            <option value="Uppercase">Uppercase</option>
                                            <option value="Lowercase">Lowercase</option>
                                            <option value="Date Format">Date Format</option>
                                            <option value="Currency Convert">Currency Convert</option>
                                            <option value="Custom">Custom</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Data Type</label>
                                        <select
                                            className="form-input"
                                            name="dataType"
                                            defaultValue={editingMapping?.dataType || 'String'}
                                        >
                                            <option value="String">String</option>
                                            <option value="Number">Number</option>
                                            <option value="Date">Date</option>
                                            <option value="Boolean">Boolean</option>
                                            <option value="Decimal">Decimal</option>
                                        </select>
                                    </div>

                                    <div className="form-group checkbox-group">
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="isMandatory"
                                                defaultChecked={editingMapping?.isMandatory}
                                            />
                                            <span>Mandatory Field</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingMapping ? 'Update Mapping' : 'Create Mapping'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Mappings;
