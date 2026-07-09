import {useEffect, useState} from 'react';
import {buildApiEndpoints} from '../../../utils/apiEndpoint';
import { getAuthToken, readErrorMessage, buildAuthHeaders } from '../../../utils/backoffice';
import Table from '../Table/Table';
import TableStyles from '../Table/Table.module.css';
import Modal from "../Modal/Modal.jsx";
import usersStyles from './UsersTable.module.css';

const USERS_ENDPOINT = buildApiEndpoints([
    import.meta.env.VITE_ADMIN_USERS_PATH ?? '/api/admin/users',
])[0];
const UPDATE_USER_ENDPOINT = import.meta.env.VITE_ADMIN_UPDATE_USER_PATH ?? '/auth/admin/update_user';
const DELETE_USER_ENDPOINT = import.meta.env.VITE_ADMIN_DELETE_USER_PATH ?? '/api/admin/delete_user';

function formatApiDate(value) {
    if (!value) return '-';
    const normalized = String(value).replace(' ', 'T');
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString();
}

const COLUMNS = [
    {key: 'id', label: 'ID'},
    {key: 'username', label: "Nom d'utilisateur"},
    {key: 'name', label: 'Name'},
    {key: 'surname', label: 'Prénom'},
    {key: 'email', label: 'Email'},
    {
        key: 'role',
        label: 'Role',
        render: (value) => (
            <span className={`${TableStyles.badge} ${TableStyles[`badge__${value}`]}`}>
                {value}
            </span>
        ),
    },
    {key: 'created_at', label: 'Created At', render: (value) => formatApiDate(value)},
    {key: 'updated_at', label: 'Updated At', render: (value) => formatApiDate(value)},
];

const createEmptyFormState = () => ({
    username: '',
    name: '',
    surname: '',
    email: '',
    role: '',
});

const UsersTable = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState(createEmptyFormState);
    const [modalError, setModalError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

        const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);

            const role = localStorage.getItem('role');
            if (role && role !== 'admin') {
                setError('Accès refusé : rôle administrateur requis.');
                return;
            }

            const token = getAuthToken();
            if (!token) {
                setError('Jeton d\'authentification manquant. Reconnectez-vous.');
                return;
            }

            const response = await fetch(USERS_ENDPOINT, {
                method: 'GET',
                headers: {
                    ...buildAuthHeaders(token),
                },
            });

            if (!response.ok) {
                const details = await readErrorMessage(response, response.statusText || 'Unknown server error');
                throw new Error(`GET ${USERS_ENDPOINT} failed (${response.status}): ${details}`);
            }

            const data = await response.json();
            setUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Impossible de charger les utilisateurs.');
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;

        try {
            const token = getAuthToken();
            if (!token) {
                alert('Jeton d\'authentification manquant. Reconnectez-vous.');
                return;
            }

            // endpoint should be something like /api/admin/delete_user?id=USER_ID
            const endpoint = `${DELETE_USER_ENDPOINT}?id=${encodeURIComponent(userId)}`;
            const response = await fetch(endpoint, {
                method: 'DELETE',
                headers: {
                    ...buildAuthHeaders(token),
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const details = await readErrorMessage(response, response.statusText || 'Unknown server error');
                throw new Error(`DELETE user failed (${response.status}): ${details}`);
            }

            fetchUsers();
        } catch (err) {
            console.error('Error deleting user:', err);
            alert('Error deleting user: ' + err.message);
        }
    };

    const openEditModal = (userId) => {
        const user = users.find((row) => row.id === userId);
        if (!user) {
            console.warn('User not found for editing:', userId);
            return;
        }

        setSelectedUser(user);
        setFormData({
            username: user.username ?? '',
            name: user.name ?? '',
            surname: user.surname ?? '',
            email: user.email ?? '',
            role: user.role ?? '',
        });
        setModalError('');
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedUser(null);
        setSubmitting(false);
        setModalError('');
        setFormData(createEmptyFormState());
    };

    const handleInputChange = (event) => {
        const {name, value} = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!selectedUser) return;

        setModalError('');
        setSubmitting(true);

        try {
            const token = getAuthToken();
            if (!token) {
                setModalError('Jeton d\'authentification manquant. Reconnectez-vous.');
                return;
            }

            const payload = {
                id: selectedUser.id,
                email: formData.email.trim(),
                role: formData.role.trim(),
            };

            const response = await fetch(UPDATE_USER_ENDPOINT, {
                method: 'PUT',
                headers: {
                    ...buildAuthHeaders(token),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const details = await readErrorMessage(response, response.statusText || 'Unknown server error');
                throw new Error(`Update failed (${response.status}): ${details}`);
            }

            await fetchUsers();
            closeModal();
        } catch (err) {
            setModalError(err instanceof Error ? err.message : 'Impossible de mettre à jour l\'utilisateur.');
            console.error('Error editing user:', err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Table
                columns={COLUMNS}
                data={users}
                loading={loading}
                error={error}
                onEdit={openEditModal}
                onDelete={handleDelete}
            />
            {modalOpen && (
                <Modal isOpen={modalOpen} onClose={closeModal}>
                    <h2 className={usersStyles.modalTitle}>
                        Modifier l’utilisateur {selectedUser?.username ?? ''}
                    </h2>
                    {modalError && (
                        <p className={usersStyles.modalError} role='alert'>
                            {modalError}
                        </p>
                    )}
                    <form className={usersStyles.modalForm} onSubmit={handleSubmit}>
                        <div className={usersStyles.modalFormField}>
                            <label htmlFor='username'>Nom d'utilisateur</label>
                            <input
                                id='username'
                                name='username'
                                type='text'
                                value={formData.username}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className={usersStyles.modalFormField}>
                            <label htmlFor='name'>Name</label>
                            <input
                                id='name'
                                name='name'
                                type='text'
                                value={formData.name}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className={usersStyles.modalFormField}>
                            <label htmlFor='surname'>Prénom</label>
                            <input
                                id='surname'
                                name='surname'
                                type='text'
                                value={formData.surname}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className={usersStyles.modalFormField}>
                            <label htmlFor='email'>Email</label>
                            <input
                                id='email'
                                name='email'
                                type='email'
                                value={formData.email}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className={usersStyles.modalFormField}>
                            <label htmlFor='role'>Role</label>
                            <select
                                id='role'
                                name='role'
                                value={formData.role}
                                onChange={handleInputChange}
                                required
                                className={usersStyles.roleSelect}
                            >
                                <option value=''>Choisir un rôle</option>
                                <option value='admin'>admin</option>
                                <option value='user'>user</option>
                                <option value='staff'>staff</option>
                            </select>
                        </div>
                        <div className={usersStyles.modalActions}>
                            <button
                                type='button'
                                className={usersStyles.modalSecondary}
                                onClick={closeModal}
                            >
                                Cancel
                            </button>
                            <button
                                type='submit'
                                className={usersStyles.modalPrimary}
                                disabled={submitting}
                            >
                                {submitting ? 'Saving...' : 'Save changes'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
};

export default UsersTable;

