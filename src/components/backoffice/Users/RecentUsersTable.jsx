import { useState, useEffect } from 'react';
import { buildApiEndpoints } from '../../../utils/apiEndpoint';
import Table from '../Table/Table';
import TableStyles from '../Table/Table.module.css';
import { getAuthToken, readErrorMessage } from '../../../utils/backoffice';

const USERS_ENDPOINT = buildApiEndpoints([
    import.meta.env.VITE_ADMIN_USERS_PATH ?? '/api/admin/users',
])[0];

const RecentUsersTable = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function loadRecentUsers() {
            try {
                setLoading(true);
                setError(null);

                const token = getAuthToken();
                if (!token) {
                    setError('Missing auth token. Please log in again.');
                    return;
                }

                const response = await fetch(USERS_ENDPOINT, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    const details = await readErrorMessage(response, response.statusText || 'Unable to fetch users.');
                    setError(details);
                    return;
                }

                const data = await response.json();
                const userArray = Array.isArray(data) ? data : [];
                // Take the last 5 users (most recent)
                setUsers(userArray.slice(-5).reverse());
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unable to fetch users.');
            } finally {
                setLoading(false);
            }
        }

        loadRecentUsers();
    }, []);

    const COLUMNS = [
        { key: 'username', label: 'Username' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        {
            key: 'role',
            label: 'Role',
            render: (value) => (
                <span className={`${TableStyles.badge} ${TableStyles[`badge__${value}`]}`}>
                    {value}
                </span>
            ),
        },
        {
            key: 'created_at',
            label: 'Created At',
            render: (value) => {
                if (!value) return '-';
                const normalized = String(value).replace(' ', 'T');
                const date = new Date(normalized);
                if (Number.isNaN(date.getTime())) return value;
                return date.toLocaleDateString();
            }
        },
    ];

    if (loading) return <div style={{ padding: '1.5rem', textAlign: 'center', color: '#666' }}>Loading users...</div>;
    if (error) return <div style={{ padding: '1.5rem', color: '#991b1b', backgroundColor: '#fef2f2' }}>Error: {error}</div>;
    if (users.length === 0) return <div style={{ padding: '1.5rem', textAlign: 'center', color: '#666' }}>No users found.</div>;

    return (
        <Table
            data={users}
            columns={COLUMNS}
            keyField="id"
        />
    );
};

export default RecentUsersTable;


