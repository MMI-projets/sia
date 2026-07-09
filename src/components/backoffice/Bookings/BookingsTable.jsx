import { useState, useMemo, useEffect } from 'react';
import { generateTicketsPdf } from '../../../pages/TicketV2/services/ticketPdf';
import Table from '../Table/Table';
import TableStyles from '../Table/Table.module.css';
import BookingsStyles from './Bookings.module.css';
import BookingsFilters from './BookingsFilters';
import { ArrowDownTrayIcon } from '@heroicons/react/24/solid';
import { getAuthToken, readErrorMessage, formatBookingDate, formatBookingTime, buildAuthHeaders } from '../../../utils/backoffice';

const BOOKINGS_ENDPOINT = '/api/bookings/admin';


const BookingsTable = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [bookingActionId, setBookingActionId] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);
    const [downloadError, setDownloadError] = useState(null);
    const [filters, setFilters] = useState({
        statuses: [],
        types: [],
        dateFrom: '',
        dateTo: '',
        searchTerm: '',
    });

    useEffect(() => {
        async function loadBookings() {
            try {
                setLoading(true);
                setError(null);

                const token = getAuthToken();
                if (!token) {
                    setError('Jeton d\'authentification manquant. Reconnectez-vous.');
                    return;
                }

                const response = await fetch(BOOKINGS_ENDPOINT, {
                    method: 'GET',
                    headers: {
                        ...buildAuthHeaders(token),
                    },
                });

                if (!response.ok) {
                    const details = await readErrorMessage(response, response.statusText || 'Impossible de charger les réservations.');
                    setError(details);
                    return;
                }

                const data = await response.json();
                setBookings(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Impossible de charger les réservations.');
            } finally {
                setLoading(false);
            }
        }

        loadBookings();
    }, []);

    async function cancelBookingById(bookingId) {
        try {
            setBookingActionId(bookingId);
            setActionError(null);

            const token = getAuthToken();
            if (!token) {
                const message = 'Jeton d\'authentification manquant. Reconnectez-vous.';
                setActionError(message);
                return;
            }

            const endpoint = `${BOOKINGS_ENDPOINT}/delete/${encodeURIComponent(String(bookingId))}`;
            const response = await fetch(endpoint, {
                method: 'PATCH',
                headers: {
                    ...buildAuthHeaders(token),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: 'cancelled' }),
            });

            if (!response.ok) {
                const details = await readErrorMessage(response, response.statusText || 'Impossible d\'annuler la réservation.');
                setActionError(details);
                return;
            }

            setBookings((previousBookings) => previousBookings.map((booking) => (
                String(booking.id) === String(bookingId)
                    ? { ...booking, status: 'cancelled' }
                    : booking
            )));
        } catch (err) {
            setActionError(err instanceof Error ? err.message : 'Impossible d\'annuler la réservation.');
        } finally {
            setBookingActionId(null);
        }
    }

    // Filtrer les réservations selon les critères
    const filteredBookings = useMemo(() => {
        return bookings.filter(booking => {
            // Filtre par statut
            if (filters.statuses.length > 0 && !filters.statuses.includes(booking.status)) {
                return false;
            }

            // Filtre par type
            if (filters.types.length > 0 && !filters.types.includes(booking.type)) {
                return false;
            }

            // Filtre par recherche (email ou nom)
            if (filters.searchTerm) {
                const searchLower = filters.searchTerm.toLowerCase();
                const fullName = `${booking.account?.name || ''} ${booking.account?.surname || ''}`.toLowerCase();
                const email = booking.account?.email || '';
                if (!fullName.includes(searchLower) && !email.toLowerCase().includes(searchLower)) {
                    return false;
                }
            }

            // Filtre par date de visite
            if (filters.dateFrom) {
                const bookingDate = new Date(booking.date);
                const filterDate = new Date(filters.dateFrom);
                if (bookingDate < filterDate) {
                    return false;
                }
            }

            if (filters.dateTo) {
                const bookingDate = new Date(booking.date);
                const filterDate = new Date(filters.dateTo);
                // Ajouter un jour à la date de fin pour inclure toute la journée
                filterDate.setDate(filterDate.getDate() + 1);
                if (bookingDate >= filterDate) {
                    return false;
                }
            }

            return true;
        });
    }, [bookings, filters]);

    const handleDownloadPdf = async (booking) => {
        setDownloadingId(booking.id);
        setDownloadError(null);

        try {
            // Adapter les données de booking au format attendu par generateTicketsPdf
            const ticketData = {
                totalTickets: booking.nb_places,
                selectedDate: new Date(booking.date),
                selectedTime: booking.start_time,
                paymentTimestamp: new Date().toLocaleString('fr-FR'),
                selectedOffer: booking.type === 'premium' ? 'premium' : 'standard',
                premiumOptionQty: 0,
                hasPromoDiscount: false,
                savedPromoCode: '',
                promoDiscountAmount: 0,
                identificationEmail: booking.account?.email || 'Non renseigné',
                ticketDownloadData: Array.from({ length: booking.nb_places }, (_, i) => ({
                    fullName: `${booking.account?.name || 'Client'} ${booking.account?.surname || ''}`.trim(),
                    tariffTitle: booking.type === 'premium' ? 'Accès premium' : 'Accès standard',
                    index: i + 1,
                })),
                orderReference: `BOOKING_${booking.id}`,
                finalTotalPrice: 0, // À adapter selon vos besoins
                formatDate: (date) => date.toLocaleDateString('fr-FR'),
                formatPrice: (price) => price.toFixed(2),
            };

            await generateTicketsPdf(ticketData);
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Erreur lors du téléchargement du PDF';
            setDownloadError(errorMsg);
            console.error('Error downloading PDF:', err);
        } finally {
            setDownloadingId(null);
        }
    };

    const handleCancelBooking = async (booking) => {
        if (!booking?.id || booking.status === 'cancelled') {
            return;
        }

        const customerLabel = booking.account?.email || `${booking.account?.name || ''} ${booking.account?.surname || ''}`.trim() || `#${booking.id}`;
        const shouldCancel = window.confirm(`Confirmer l'annulation de la réservation ${customerLabel} ?`);

        if (!shouldCancel) {
            return;
        }

        await cancelBookingById(booking.id);
    };

    const COLUMNS = [
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date', render: (value) => formatBookingDate(value) },
        { key: 'start_time', label: 'Heure', render: (value) => formatBookingTime(value) },
        { key: 'type', label: 'Type' },
        { key: 'nb_places', label: 'Places' },
        {
            key: 'status',
            label: 'Statut',
            render: (value) => (
                <span className={`${TableStyles.badge} ${TableStyles[`badge__${value}`]}`}>
                    {value}
                </span>
            ),
        },
        {
            key: 'account-client',
            label: 'Client',
            render: (value, row) => {
                const account = row.account;
                if (!account) return '-';
                const fullName = `${account.name ?? ''} ${account.surname ?? ''}`.trim();
                return fullName || account.email || '-';
            },
        },
        {
            key: 'account-email',
            label: 'Email',
            render: (value, row) => {
                const account = row.account;
                if (!account) return '-';
                return account.email || '-';
            },
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (value, row) => {
                const booking = row;
                const isDownloading = downloadingId === booking.id;
                const isCancelling = bookingActionId === booking.id;
                const isCancelled = booking?.status === 'cancelled';

                if (isCancelled) {
                    return <span>-</span>;
                }

                return (
                    <div className={BookingsStyles.actionButtons}>
                        <button
                            onClick={() => booking && handleDownloadPdf(booking)}
                            disabled={isDownloading || isCancelling}
                            className={BookingsStyles.downloadButton}
                            title="Télécharger le PDF des billets"
                        >
                            <ArrowDownTrayIcon className={BookingsStyles.downloadIcon} />
                            {isDownloading ? 'Génération...' : 'PDF'}
                        </button>
                        <button
                            onClick={() => booking && handleCancelBooking(booking)}
                            disabled={isCancelling || isDownloading}
                            className={BookingsStyles.cancelButton}
                            title="Annuler la réservation"
                        >
                            {isCancelling ? 'Annulation...' : 'Annuler'}
                        </button>
                    </div>
                );
            },
        },
    ];

    const runtimeError = actionError || downloadError;

    if (loading) return <div className={BookingsStyles.loadingMessage}>Chargement des réservations...</div>;
    if (error) return <div className={BookingsStyles.errorMessage}>Erreur : {error}</div>;
    if (bookings.length === 0) return <div className={BookingsStyles.emptyMessage}>Aucune réservation</div>;

    return (
        <div className={BookingsStyles.bookingsTableContainer}>
            {runtimeError ? <div className={BookingsStyles.errorMessage}>Erreur : {runtimeError}</div> : null}
            <BookingsFilters filters={filters} onFiltersChange={setFilters} />
            {filteredBookings.length === 0 ? (
                <div className={BookingsStyles.emptyMessage}>Aucune réservation ne correspond aux filtres</div>
            ) : (
                <Table
                    data={filteredBookings}
                    columns={COLUMNS}
                    keyField="id"
                />
            )}
        </div>
    );
};

export default BookingsTable;

