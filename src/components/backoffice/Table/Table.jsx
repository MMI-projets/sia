import TableStyles from './Table.module.css';

const Table = ({ columns, data, loading, error, onEdit, onDelete }) => {
    if (loading) return <div className={TableStyles.loading}>Loading...</div>;
    if (error) return <div className={TableStyles.error}>Error: {error}</div>;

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
                            No data found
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
                                            title="Edit"
                                        >
                                            Edit
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            className={TableStyles.btnDelete}
                                            onClick={() => onDelete(row.id)}
                                            title="Delete"
                                        >
                                            Delete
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