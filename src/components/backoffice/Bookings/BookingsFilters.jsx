import { useState } from 'react';
import BookingsStyles from './Bookings.module.css';
import { XMarkIcon, FunnelIcon } from '@heroicons/react/24/solid';

const BookingsFilters = ({ filters, onFiltersChange }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleStatusChange = (status) => {
        const newStatuses = filters.statuses.includes(status)
            ? filters.statuses.filter(s => s !== status)
            : [...filters.statuses, status];
        onFiltersChange({ ...filters, statuses: newStatuses });
    };

    const handleTypeChange = (type) => {
        const newTypes = filters.types.includes(type)
            ? filters.types.filter(t => t !== type)
            : [...filters.types, type];
        onFiltersChange({ ...filters, types: newTypes });
    };

    const handleDateFromChange = (e) => {
        onFiltersChange({ ...filters, dateFrom: e.target.value });
    };

    const handleDateToChange = (e) => {
        onFiltersChange({ ...filters, dateTo: e.target.value });
    };

    const handleSearchChange = (e) => {
        onFiltersChange({ ...filters, searchTerm: e.target.value });
    };

    const handleReset = () => {
        onFiltersChange({
            statuses: [],
            types: [],
            dateFrom: '',
            dateTo: '',
            searchTerm: '',
        });
    };

    const isFiltered = filters.statuses.length > 0 
        || filters.types.length > 0 
        || filters.dateFrom 
        || filters.dateTo 
        || filters.searchTerm;

    const statusLabels = {
        confirmed: 'Confirmé',
        pending: 'En attente',
        cancelled: 'Annulé',
    };

    const typeLabels = {
        standard: 'Standard',
        premium: 'Premium',
    };

    return (
        <div className={BookingsStyles.filtersContainer}>
            <div className={BookingsStyles.filtersHeader}>
                <button
                    className={BookingsStyles.toggleFiltersButton}
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <FunnelIcon className={BookingsStyles.funnelIcon} />
                    <span>Filtres</span>
                    {isFiltered && <span className={BookingsStyles.filterBadge}>{Object.values(filters).flat().filter(v => v).length}</span>}
                </button>
                {isFiltered && (
                    <button
                        className={BookingsStyles.resetButton}
                        onClick={handleReset}
                        title="Réinitialiser les filtres"
                    >
                        <XMarkIcon className={BookingsStyles.resetIcon} />
                        Réinitialiser
                    </button>
                )}
            </div>

            {isExpanded && (
                <div className={BookingsStyles.filtersContent}>
                    {/* Recherche */}
                    <div className={BookingsStyles.filterGroup}>
                        <label htmlFor="search" className={BookingsStyles.filterLabel}>
                            🔍 Recherche
                        </label>
                        <input
                            id="search"
                            type="text"
                            placeholder="Email ou nom du client..."
                            value={filters.searchTerm}
                            onChange={handleSearchChange}
                            className={BookingsStyles.filterInput}
                        />
                    </div>

                    {/* Statuts */}
                    <div className={BookingsStyles.filterGroup}>
                        <label className={BookingsStyles.filterLabel}>📊 Statut</label>
                        <div className={BookingsStyles.filterCheckboxes}>
                            {Object.entries(statusLabels).map(([status, label]) => (
                                <label key={status} className={BookingsStyles.filterCheckboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={filters.statuses.includes(status)}
                                        onChange={() => handleStatusChange(status)}
                                        className={BookingsStyles.customCheckbox}
                                    />
                                    <span className={BookingsStyles.checkboxCustom}></span>
                                    <span className={BookingsStyles.checkboxText}>
                                        {label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Types */}
                    <div className={BookingsStyles.filterGroup}>
                        <label className={BookingsStyles.filterLabel}>🎫 Type</label>
                        <div className={BookingsStyles.filterCheckboxes}>
                            {Object.entries(typeLabels).map(([type, label]) => (
                                <label key={type} className={BookingsStyles.filterCheckboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={filters.types.includes(type)}
                                        onChange={() => handleTypeChange(type)}
                                        className={BookingsStyles.customCheckbox}
                                    />
                                    <span className={BookingsStyles.checkboxCustom}></span>
                                    <span className={BookingsStyles.checkboxText}>
                                        {label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Dates */}
                    <div className={BookingsStyles.filterGroup}>
                        <label htmlFor="dateFrom" className={BookingsStyles.filterLabel}>
                            📅 Date de visite (De)
                        </label>
                        <input
                            id="dateFrom"
                            type="date"
                            value={filters.dateFrom}
                            onChange={handleDateFromChange}
                            className={BookingsStyles.filterInput}
                        />
                    </div>

                    <div className={BookingsStyles.filterGroup}>
                        <label htmlFor="dateTo" className={BookingsStyles.filterLabel}>
                            📅 Date de visite (À)
                        </label>
                        <input
                            id="dateTo"
                            type="date"
                            value={filters.dateTo}
                            onChange={handleDateToChange}
                            className={BookingsStyles.filterInput}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingsFilters;


