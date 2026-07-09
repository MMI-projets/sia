import TableStyles from './Table.module.css';

const Table = ({ columns, data, loading, error, onEdit, onDelete }) => {
    if (loading) return <div className={TableStyles.loading}>Chargement...</div>;
    if (error) return <div className={TableStyles.error}>Erreur : {error}</div>;

    return (
        <div className={TableStyles.tableContainer}>
            <table className={TableStyles.table}>
                <thead>
                <tr>
                    {columns.map((col) => (
                        <th key={col.key}>{col.label}</th>
                    ))}
                    {(onEdit || onDelete) && <th>Actions</th>}
                </tr>
                </thead>
                <tbody>
                {data.length === 0 ? (
                    <tr>
                        <td colSpan={columns.length + 1} className={TableStyles.noData}>
                            Aucune donnée
                        </td>
                    </tr>
                ) : (
                    data.map((row) => (
                        <tr key={row.id}>
                            {columns.map((col) => (
                                <td key={col.key}>
                                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                                </td>
                            ))}
                            {(onEdit || onDelete) && (
                                <td className={TableStyles.actions}>
                                    {onEdit && (
                                        <button
                                            className={TableStyles.btnEdit}
                                            onClick={() => onEdit(row.id)}
                                            title="Modifier"
                                        >
                                            Modifier
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            className={TableStyles.btnDelete}
                                            onClick={() => onDelete(row.id)}
                                            title="Supprimer"
                                        >
                                            Supprimer
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))
                )}
                </tbody>
            </table>
        </div>
    );
};

export default Table;