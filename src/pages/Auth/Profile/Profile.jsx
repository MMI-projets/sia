import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from "react-i18next";
import { buildApiEndpoints } from '../../../utils/apiEndpoint.js';
import { buildAuthHeaders, clearAuthSession, getValidAuthToken } from '../../../utils/authSession.js';
import { useDialogA11y } from '../../../utils/useDialogA11y.js';
import styles from './Profile.module.css';
import SiteNavbar from "../../../components/nav-bar/SiteNavbar";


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

const Profile = () => {
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language === 'fr' ? 'fr-FR' : 'en-GB';

    const [user, setUser] = useState(defaultUser);
    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(true);
    const [bookingsError, setBookingsError] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editMode, setEditMode] = useState(false);
    const [form, setForm] = useState({ username: '', email: '', surname: '', name: '' });
    const [updateStatus, setUpdateStatus] = useState(null);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '' });
    const [passwordStatus, setPasswordStatus] = useState(null);

    const [confirmDelete, setConfirmDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const navigate = useNavigate();

    // Ne pas laisser fermer (clic extérieur ou Échap) pendant la suppression.
    const closeDeleteDialog = useCallback(() => {
        if (deleteLoading) return;
        setConfirmDelete(null);
    }, [deleteLoading]);
    const deleteDialogRef = useDialogA11y(confirmDelete !== null, closeDeleteDialog);

    // Formatage dynamique selon la langue
    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleString(currentLang, {
            day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
        }).replace(',', i18n.language === 'fr' ? ' à' : ' at');
    };

    const formatShortDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString(currentLang, {
            day: '2-digit', month: 'short', year: 'numeric',
        });
    };

    const STATUS_STYLES = {
        confirmed: 'statusConfirmed',
        pending: 'statusPending',
        cancelled: 'statusCancelled',
        passed: 'statusPassed',
    };

    const handleLogout = useCallback(() => {
        clearAuthSession();
        navigate('/login');
    }, [navigate]);

    function isCancellable(booking) {
        if (booking.status === 'cancelled' || booking.status === 'passed') return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const bookingDate = new Date(booking.date);
        bookingDate.setHours(0, 0, 0, 0);
        return bookingDate >= today;
    }

    useEffect(() => {
        const token = getValidAuthToken();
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
                        setError(t('profile.messages.session_expired'));
                        setTimeout(() => handleLogout(), 1500);
                    } else if (response.status === 404) {
                        setError(t('profile.messages.not_found'));
                    } else {
                        setError(t('profile.messages.error_load'));
                    }
                    setLoading(false);
                    return;
                }
                const data = await response.json();
                setUser({ ...data, avatar: defaultAvatar });
                setForm({ username: data.username || '', email: data.email || '', surname: data.surname || '', name: data.name || '' });
                setLoading(false);
            })
            .catch(() => {
                setError(t('profile.messages.network_error'));
                setLoading(false);
            });
    }, [navigate, t, handleLogout]);

    useEffect(() => {
        let isMounted = true;
        const token = getValidAuthToken();
        if (!token) return;

        fetch(BOOKINGS_URL, { method: 'GET', headers: buildAuthHeaders() })
            .then(async (response) => {
                if (!isMounted) return;
                if (!response.ok) {
                    setBookingsError(t('profile.messages.error_load'));
                    setBookingsLoading(false);
                    return;
                }
                const data = await response.json();
                setBookings(Array.isArray(data) ? data : []);
                setBookingsLoading(false);
            })
            .catch(() => {
                if (!isMounted) return;
                setBookingsError(t('profile.messages.network_error'));
                setBookingsLoading(false);
            });
        return () => { isMounted = false; };
    }, [t]);

    async function handleDeleteBooking(bookingId) {
        setDeleteLoading(true);
        setDeleteError('');
        try {
            const response = await fetch(DELETE_BOOKING_URL, {
                method: 'DELETE',
                headers: { ...buildAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_booking: bookingId }),
            });
            if (!response.ok) {
                setDeleteError(t('profile.messages.error_load'));
                setDeleteLoading(false);
                return;
            }
            setBookings((prev) => prev.filter((b) => b.id !== bookingId));
            setConfirmDelete(null);
        } catch {
            setDeleteError(t('profile.messages.network_error'));
        } finally {
            setDeleteLoading(false);
        }
    }

    async function handleUpdate(e) {
        e.preventDefault();
        setUpdateStatus(null);
        try {
            const response = await fetch(UPDATE_URL, {
                method: 'PUT',
                headers: { ...buildAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await response.json();
            if (!response.ok) {
                setUpdateStatus({ type: 'error', text: data.error || t('profile.messages.error_load') });
                return;
            }
            setUser((u) => ({ ...u, ...form, ...data }));
            setEditMode(false);
            setUpdateStatus({ type: 'success', text: t('profile.messages.update_success') });
        } catch {
            setUpdateStatus({ type: 'error', text: t('profile.messages.network_error') });
        }
    }

    async function handlePasswordUpdate(e) {
        e.preventDefault();
        setPasswordStatus(null);
        try {
            const response = await fetch(PASSWORD_URL, {
                method: 'PUT',
                headers: { ...buildAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(passwordForm),
            });
            if (!response.ok) {
                setPasswordStatus({ type: 'error', text: t('profile.messages.error_load') });
                return;
            }
            setPasswordStatus({ type: 'success', text: t('profile.messages.password_success') });
            setPasswordForm({ current_password: '', new_password: '' });
            setShowPasswordForm(false);
        } catch {
            setPasswordStatus({ type: 'error', text: t('profile.messages.network_error') });
        }
    }

    if (loading) return <div className={styles.profileContainer}>{t('profile.loading')}</div>;
    if (error) return <div className={styles.profileContainer}><div className={styles.errorMsg}>{error}</div></div>;

    return (

        <>
            <SiteNavbar backgroundColor="transparent"/>
        <div className={styles.profileContainer}>
            {/* Décoratif : le nom de l'utilisateur est annoncé juste à côté. */}
            <img src={user.avatar || defaultAvatar} alt="" className={styles.profileAvatar} />
            <div className={styles.profileName}>{user.name} {user.surname}</div>
            <div className={styles.profileEmail}>{user.email}</div>

            <div className={styles.profileInfo}>
                <span className={styles.profileInfoRow}><strong>{t('profile.labels.username')} :</strong> {user.username}</span>
                <span className={styles.profileInfoRow}><strong>{t('profile.labels.role')} :</strong> {user.role}</span>
                <span className={styles.profileInfoRow}><strong>{t('profile.labels.created')} :</strong> {formatDate(user.created_at)}</span>
                <span className={styles.profileInfoRow}><strong>{t('profile.labels.updated')} :</strong> {formatDate(user.updated_at)}</span>
            </div>

            {editMode ? (
                <form onSubmit={handleUpdate} className={styles.profileForm}>
                    <div className={styles.formGroup}>
                        <label>{t('profile.labels.username')}</label>
                        <input name="username" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} required className={styles.inputField} />
                    </div>
                    <div className={styles.formGroup}>
                        <label>{t('profile.labels.email')}</label>
                        <input name="email" type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required className={styles.inputField} />
                    </div>
                    <div className={styles.formGroup}>
                        <label>{t('profile.labels.surname')}</label>
                        <input name="surname" value={form.surname} onChange={(e) => setForm({...form, surname: e.target.value})} required className={styles.inputField} />
                    </div>
                    <div className={styles.formGroup}>
                        <label>{t('profile.labels.name')}</label>
                        <input name="name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required className={styles.inputField} />
                    </div>
                    <div className={styles.profileActions}>
                        <button className={styles.profileButtonPrimary} type="submit">{t('profile.actions.save')}</button>
                        <button className={styles.profileButton} type="button" onClick={() => setEditMode(false)}>{t('profile.actions.cancel')}</button>
                    </div>
                    {updateStatus && <div className={updateStatus.type === 'success' ? styles.successMsg : styles.errorMsg}>{updateStatus.text}</div>}
                </form>
            ) : (
                <>
                    {updateStatus?.type === 'success' && <div className={styles.successMsg}>{updateStatus.text}</div>}
                    {passwordStatus && (
                        <div className={passwordStatus.type === 'success' ? styles.successMsg : styles.errorMsg} role="status">
                            {passwordStatus.text}
                        </div>
                    )}
                    {showPasswordForm && (
                        <form onSubmit={handlePasswordUpdate} className={styles.profileForm}>
                            <div className={styles.formGroup}>
                                <label>{t('profile.actions.change_password')}</label>
                                <input name="current_password" type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({...passwordForm, current_password: e.target.value})} required className={styles.inputField} />
                                <input name="new_password" type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({...passwordForm, new_password: e.target.value})} required className={styles.inputField} />
                            </div>
                            <div className={styles.profileActions}>
                                <button className={styles.profileButtonPrimary} type="submit">{t('profile.actions.confirm')}</button>
                                <button className={styles.profileButton} type="button" onClick={() => setShowPasswordForm(false)}>{t('profile.actions.cancel')}</button>
                            </div>
                        </form>
                    )}
                    <div className={styles.profileActions}>
                        <button className={styles.profileButton} onClick={() => setEditMode(true)}>{t('profile.actions.edit')}</button>
                        <button className={styles.profileButton} onClick={() => setShowPasswordForm(true)}>{t('profile.actions.change_password')}</button>
                        <button className={styles.profileButtonDanger} onClick={handleLogout}>{t('profile.logout')}</button>
                    </div>
                </>
            )}

            <div className={styles.bookingsSection}>
                <h2 className={styles.bookingsTitle}>{t('profile.bookings.title')}</h2>
                {bookingsLoading ? (
                    <div>{t('profile.bookings.loading')}</div>
                ) : bookingsError ? (
                    <div className={styles.errorMsg}>{bookingsError}</div>
                ) : bookings.length === 0 ? (
                    <div className={styles.bookingsEmpty}>{t('profile.bookings.empty')}</div>
                ) : (
                    <table className={styles.bookingsTable}>
                        <thead>
                        <tr>
                            <th>{t('profile.bookings.table.date')}</th>
                            <th>{t('profile.bookings.table.time')}</th>
                            <th>{t('profile.bookings.table.type')}</th>
                            <th>{t('profile.bookings.table.slots')}</th>
                            <th>{t('profile.bookings.table.status')}</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                        {bookings.map((b) => (
                            <tr key={b.id}>
                                <td>{formatShortDate(b.date)}</td>
                                <td>{b.start_time}</td>
                                <td className={styles.bookingsType}>{b.type === 'classic' ? 'Classique' : 'VR'}</td>
                                <td>{b.nb_places}</td>
                                <td><span className={styles[STATUS_STYLES[b.status]] || styles.statusBadge}>{t(`profile.status.${b.status}`)}</span></td>
                                <td>{isCancellable(b) && <button className={styles.deleteBtn} onClick={() => setConfirmDelete(b.id)} disabled={deleteLoading}>{t('profile.actions.delete')}</button>}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>

            {confirmDelete !== null && (
                <div className={styles.modalOverlay} onClick={closeDeleteDialog}>
                    <div
                        className={styles.modalBox}
                        onClick={(e) => e.stopPropagation()}
                        ref={deleteDialogRef}
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-booking-title"
                        tabIndex={-1}
                    >
                        <div className={styles.modalTitle} id="delete-booking-title">{t('profile.actions.delete')}</div>
                        <p>{t('profile.bookings.modal_text')}</p>
                        {deleteError && <div className={styles.errorMsg} role="alert">{deleteError}</div>}
                        <div className={styles.modalActions}>
                            <button className={styles.profileButtonDanger} onClick={() => handleDeleteBooking(confirmDelete)} disabled={deleteLoading}>{deleteLoading ? '...' : t('profile.actions.confirm')}</button>
                            <button className={styles.profileButton} onClick={closeDeleteDialog} disabled={deleteLoading}>{t('profile.actions.back')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </>
    );
};

export default Profile;