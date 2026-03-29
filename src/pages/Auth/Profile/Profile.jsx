import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { buildApiEndpoints } from '../../../utils/apiEndpoint.js';
import { buildAuthHeaders, getAuthToken } from '../../../utils/backoffice.js';
import styles from './Profile.module.css';

const defaultAvatar = '/assets/img/pfp-default.webp';

const defaultUser = {
    name: '',
    email: '',
    avatar: defaultAvatar,
};

const [API_URL] = buildApiEndpoints(['/api/me']);
const [UPDATE_URL] = buildApiEndpoints(['/api/me/update']);
const [PASSWORD_URL] = buildApiEndpoints(['/api/me/password']);
const [BOOKINGS_URL] = buildApiEndpoints(['/api/bookings/my']);
const [DELETE_BOOKING_URL] = buildApiEndpoints(['/api/bookings/delete']);

function formatDateFr(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date
        .toLocaleString('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
        .replace(',', ' à');
}

function formatShortDateFr(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

const STATUS_LABELS = {
    confirmed: 'Confirmée',
    pending: 'En attente',
    cancelled: 'Annulée',
    passed: 'Passée',
};

const STATUS_STYLES = {
    confirmed: 'statusConfirmed',
    pending: 'statusPending',
    cancelled: 'statusCancelled',
    passed: 'statusPassed',
};

/**
 * Le bouton Annuler n'apparait que si :
 *  - le statut n'est ni "cancelled" ni "passed"
 *  - la date de la réservation n'est pas déjà passée
 */
function isCancellable(booking) {
    if (booking.status === 'cancelled' || booking.status === 'passed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookingDate = new Date(booking.date);
    bookingDate.setHours(0, 0, 0, 0);
    return bookingDate >= today;
}

const Profile = () => {
    const [user, setUser] = useState(defaultUser);
    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(true);
    const [bookingsError, setBookingsError] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editMode, setEditMode] = useState(false);
    const [form, setForm] = useState({ username: '', email: '', surname: '', name: '' });
    const [updateStatus, setUpdateStatus] = useState('');
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '' });
    const [passwordStatus, setPasswordStatus] = useState('');

    // Delete booking state
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const navigate = useNavigate();

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('account');
        localStorage.removeItem('role');
        navigate('/login');
    }

    // Fetch user profile
    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            navigate('/login', { replace: true });
            return;
        }

        fetch(API_URL, {
            method: 'GET',
            headers: buildAuthHeaders(),
        })
            .then(async (response) => {
                if (!response.ok) {
                    if (response.status === 401) {
                        setError('Session expirée ou non autorisée.');
                        setTimeout(() => handleLogout(), 1500);
                    } else if (response.status === 404) {
                        setError('Compte non trouvé.');
                    } else {
                        setError('Erreur lors du chargement du profil.');
                    }
                    setLoading(false);
                    return;
                }
                const data = await response.json();
                setUser({
                    id: data.id,
                    surname: data.surname,
                    name: data.name,
                    username: data.username,
                    email: data.email,
                    role: data.role,
                    created_at: data.created_at,
                    updated_at: data.updated_at,
                    avatar: defaultAvatar,
                });
                setForm({
                    username: data.username || '',
                    email: data.email || '',
                    surname: data.surname || '',
                    name: data.name || '',
                });
                setLoading(false);
            })
            .catch(() => {
                setError('Erreur réseau ou serveur.');
                setLoading(false);
            });
    }, [navigate]);

    // Fetch bookings
    useEffect(() => {
        let isMounted = true;
        const token = getAuthToken();
        if (!token) return;

        fetch(BOOKINGS_URL, {
            method: 'GET',
            headers: buildAuthHeaders(),
        })
            .then(async (response) => {
                if (!isMounted) return;
                if (!response.ok) {
                    if (response.status === 401) {
                        setBookingsError('Session expirée ou non autorisée.');
                    } else if (response.status === 404) {
                        setBookingsError('Aucune réservation trouvée.');
                    } else {
                        setBookingsError('Erreur lors du chargement des réservations.');
                    }
                    setBookingsLoading(false);
                    return;
                }
                const data = await response.json();
                setBookings(Array.isArray(data) ? data : []);
                setBookingsLoading(false);
            })
            .catch(() => {
                if (!isMounted) return;
                setBookingsError('Erreur réseau ou serveur.');
                setBookingsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    // Delete a booking
    async function handleDeleteBooking(bookingId) {
        setDeleteLoading(true);
        setDeleteError('');
        try {
            const response = await fetch(DELETE_BOOKING_URL, {
                method: 'DELETE',
                headers: { ...buildAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_booking: bookingId }),
            });
            const data = await response.json();
            if (!response.ok) {
                setDeleteError(data.error || 'Erreur lors de la suppression.');
                setDeleteLoading(false);
                return;
            }
            setBookings((prev) => prev.filter((b) => b.id !== bookingId));
            setConfirmDelete(null);
        } catch {
            setDeleteError('Erreur réseau ou serveur.');
        } finally {
            setDeleteLoading(false);
        }
    }

    function handleEditChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleUpdate(e) {
        e.preventDefault();
        setUpdateStatus('');
        try {
            const response = await fetch(UPDATE_URL, {
                method: 'PUT',
                headers: { ...buildAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await response.json();
            if (!response.ok) {
                setUpdateStatus(data.error || 'Erreur lors de la mise à jour.');
                return;
            }
            setUser((u) => ({ ...u, ...form, ...data }));
            setEditMode(false);
            setUpdateStatus(data.status || 'Informations mises à jour avec succès');
        } catch {
            setUpdateStatus('Erreur réseau ou serveur.');
        }
    }

    function handlePasswordChange(e) {
        setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    }

    async function handlePasswordUpdate(e) {
        e.preventDefault();
        setPasswordStatus('');
        try {
            const response = await fetch(PASSWORD_URL, {
                method: 'PUT',
                headers: { ...buildAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(passwordForm),
            });
            const data = await response.json();
            if (!response.ok) {
                setPasswordStatus(data.error || 'Erreur lors de la mise à jour du mot de passe.');
                return;
            }
            setPasswordStatus(data.message || 'Mot de passe mis à jour avec succès');
            setPasswordForm({ current_password: '', new_password: '' });
            setShowPasswordForm(false);
        } catch {
            setPasswordStatus('Erreur réseau ou serveur.');
        }
    }

    if (loading) {
        return <div className={styles.profileContainer}>Chargement du profil...</div>;
    }

    if (error) {
        return (
            <div className={styles.profileContainer}>
                <div className={styles.errorMsg}>{error}</div>
            </div>
        );
    }

    return (
        <div className={styles.profileContainer}>
            <img
                src={user.avatar || defaultAvatar}
                alt="Avatar"
                className={styles.profileAvatar}
            />
            <div className={styles.profileName}>
                {user.name} {user.surname}
            </div>
            <div className={styles.profileEmail}>{user.email}</div>

            <div className={styles.profileInfo}>
        <span className={styles.profileInfoRow}>
          <strong>Nom d'utilisateur :</strong> {user.username}
        </span>
                <span className={styles.profileInfoRow}>
          <strong>Rôle :</strong> {user.role}
        </span>
                <span className={styles.profileInfoRow}>
          <strong>Créé le :</strong> {formatDateFr(user.created_at)}
        </span>
                <span className={styles.profileInfoRow}>
          <strong>Modifié le :</strong> {formatDateFr(user.updated_at)}
        </span>
            </div>

            {editMode ? (
                <form onSubmit={handleUpdate} className={styles.profileForm}>
                    <div className={styles.formGroup}>
                        <label htmlFor="username">Nom d'utilisateur</label>
                        <input
                            id="username"
                            name="username"
                            value={form.username}
                            onChange={handleEditChange}
                            required
                            className={styles.inputField}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleEditChange}
                            required
                            className={styles.inputField}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label htmlFor="surname">Nom</label>
                        <input
                            id="surname"
                            name="surname"
                            value={form.surname}
                            onChange={handleEditChange}
                            required
                            className={styles.inputField}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label htmlFor="name">Prénom</label>
                        <input
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={handleEditChange}
                            required
                            className={styles.inputField}
                        />
                    </div>
                    <div className={styles.profileActions}>
                        <button className={styles.profileButtonPrimary} type="submit">
                            Enregistrer
                        </button>
                        <button
                            className={styles.profileButton}
                            type="button"
                            onClick={() => setEditMode(false)}
                        >
                            Annuler
                        </button>
                    </div>
                    {updateStatus && (
                        <div
                            className={
                                updateStatus.includes('succès')
                                    ? styles.successMsg
                                    : styles.errorMsg
                            }
                        >
                            {updateStatus}
                        </div>
                    )}
                </form>
            ) : (
                <>
                    {showPasswordForm && (
                        <form onSubmit={handlePasswordUpdate} className={styles.profileForm}>
                            <div className={styles.formGroup}>
                                <label htmlFor="current_password">Mot de passe actuel</label>
                                <input
                                    id="current_password"
                                    name="current_password"
                                    type="password"
                                    value={passwordForm.current_password}
                                    onChange={handlePasswordChange}
                                    required
                                    className={styles.inputField}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label htmlFor="new_password">Nouveau mot de passe</label>
                                <input
                                    id="new_password"
                                    name="new_password"
                                    type="password"
                                    value={passwordForm.new_password}
                                    onChange={handlePasswordChange}
                                    required
                                    className={styles.inputField}
                                />
                            </div>
                            <div className={styles.profileActions}>
                                <button className={styles.profileButtonPrimary} type="submit">
                                    Changer le mot de passe
                                </button>
                                <button
                                    className={styles.profileButton}
                                    type="button"
                                    onClick={() => setShowPasswordForm(false)}
                                >
                                    Annuler
                                </button>
                            </div>
                            {passwordStatus && (
                                <div
                                    className={
                                        passwordStatus.includes('succès')
                                            ? styles.successMsg
                                            : styles.errorMsg
                                    }
                                >
                                    {passwordStatus}
                                </div>
                            )}
                        </form>
                    )}

                    <div className={styles.profileActions}>
                        <button
                            className={styles.profileButton}
                            onClick={() => setEditMode(true)}
                        >
                            Modifier le profil
                        </button>
                        <button
                            className={styles.profileButton}
                            onClick={() => setShowPasswordForm(true)}
                        >
                            Changer le mot de passe
                        </button>
                        <button
                            className={styles.profileButtonDanger}
                            onClick={handleLogout}
                        >
                            Se déconnecter
                        </button>
                    </div>
                </>
            )}

            {/* Réservations */}
            <div className={styles.bookingsSection}>
                <h2 className={styles.bookingsTitle}>Mes réservations</h2>

                {bookingsLoading ? (
                    <div>Chargement des réservations...</div>
                ) : bookingsError ? (
                    <div className={styles.errorMsg}>{bookingsError}</div>
                ) : bookings.length === 0 ? (
                    <div className={styles.bookingsEmpty}>
                        Vous n'avez pas encore créé de réservation.
                    </div>
                ) : (
                    <>
                        {deleteError && (
                            <div className={styles.errorMsg}>{deleteError}</div>
                        )}
                        <table className={styles.bookingsTable}>
                            <thead>
                            <tr>
                                <th>Date</th>
                                <th>Heure</th>
                                <th>Type</th>
                                <th>Places</th>
                                <th>Statut</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            {bookings.map((b) => (
                                <tr key={b.id}>
                                    <td>{formatShortDateFr(b.date)}</td>
                                    <td>{b.start_time}</td>
                                    <td className={styles.bookingsType}>
                                        {b.type === 'classic' ? 'Classique' : 'VR'}
                                    </td>
                                    <td>{b.nb_places}</td>
                                    <td>
                      <span className={styles[STATUS_STYLES[b.status]] || styles.statusBadge}>
                        {STATUS_LABELS[b.status] || b.status}
                      </span>
                                    </td>
                                    <td>
                                        {isCancellable(b) && (
                                            <button
                                                className={styles.deleteBtn}
                                                onClick={() => {
                                                    setDeleteError('');
                                                    setConfirmDelete(b.id);
                                                }}
                                                disabled={deleteLoading}
                                            >
                                                Annuler
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>

            {/* Modal de confirmation */}
            {confirmDelete !== null && (
                <div className={styles.modalOverlay} onClick={() => !deleteLoading && setConfirmDelete(null)}>
                    <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalTitle}>Annuler la réservation</div>
                        <p>
                            Cette action est irréversible. Les places seront libérées et
                            disponibles pour d'autres visiteurs.
                        </p>
                        {deleteError && (
                            <div className={styles.errorMsg}>{deleteError}</div>
                        )}
                        <div className={styles.modalActions}>
                            <button
                                className={styles.profileButtonDanger}
                                onClick={() => handleDeleteBooking(confirmDelete)}
                                disabled={deleteLoading}
                            >
                                {deleteLoading ? 'Suppression...' : 'Confirmer'}
                            </button>
                            <button
                                className={styles.profileButton}
                                onClick={() => {
                                    setConfirmDelete(null);
                                    setDeleteError('');
                                }}
                                disabled={deleteLoading}
                            >
                                Retour
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;