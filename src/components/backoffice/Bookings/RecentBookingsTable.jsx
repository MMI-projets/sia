import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { generateTicketsPdf } from '../../../pages/TicketV2/services/ticketPdf';
import Table from '../Table/Table';
import TableStyles from '../Table/Table.module.css';
import BookingsStyles from './Bookings.module.css';
import { ChevronRightIcon, ArrowDownTrayIcon } from '@heroicons/react/24/solid';
import { getAuthToken, readErrorMessage, formatBookingDate, formatBookingTime } from '../../../utils/backoffice';

const RECENT_BOOKINGS_ENDPOINT = '/api/bookings/admin/5';


const RecentBookingsTable = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);
    const [downloadError, setDownloadError] = useState(null);

    useEffect(() => {
        async function loadRecentBookings() {
            try {
                setLoading(true);
                setError(null);

                const token = getAuthToken();
                if (!token) {
                    setError('Missing auth token. Please log in again.');
                    return;
                }

                const response = await fetch(RECENT_BOOKINGS_ENDPOINT, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    const details = await readErrorMessage(response, response.statusText || 'Unable to fetch bookings.');
                    setError(details);
                    return;
                }

                const data = await response.json();
                setBookings(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unable to fetch bookings.');
            } finally {
                setLoading(false);
            }
        }

        loadRecentBookings();
    }, []);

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

    const COLUMNS = [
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
            key: 'account',
            label: 'Client',
            render: (account) => {
                if (!account) return '-';
                const fullName = `${account.name ?? ''} ${account.surname ?? ''}`.trim();
                return fullName || account.email || '-';
            },
        },
        {
            key: 'id',
            label: 'Actions',
            render: (id) => {
                const booking = bookings.find(b => b.id === id);
                const isDownloading = downloadingId === id;
                const isCancelled = booking?.status === 'cancelled';

                if (isCancelled) {
                    return <span>-</span>;
                }

                return (
                    <button
                        onClick={() => booking && handleDownloadPdf(booking)}
                        disabled={isDownloading}
                        className={BookingsStyles.downloadButton}
                        title="Télécharger le PDF des billets"
                    >
                        <ArrowDownTrayIcon className={BookingsStyles.downloadIcon} />
                        {isDownloading ? 'Génération...' : 'PDF'}
                    </button>
                );
            },
        },
    ];

    if (downloadError) {
        return (
            <>
                <div className={BookingsStyles.errorMessage}>Erreur : {downloadError}</div>
                {!loading && bookings.length > 0 && <Table data={bookings} columns={COLUMNS} keyField="id" />}
            </>
        );
    }

    if (loading) return <div className={BookingsStyles.loadingMessage}>Chargement des réservations...</div>;
    if (error) return <div className={BookingsStyles.errorMessage}>Erreur : {error}</div>;
    if (bookings.length === 0) return <div className={BookingsStyles.emptyMessage}>Aucune réservation</div>;

    return (
        <div className={BookingsStyles.recentBookingsContainer}>
            <Table
                data={bookings}
                columns={COLUMNS}
                keyField="id"
            />
            <div className={BookingsStyles.viewAllContainer}>
                <button
                    className={BookingsStyles.viewAllButton}
                    onClick={() => navigate('/backoffice/bookings')}
                >
                    Voir tous les billets
                    <ChevronRightIcon className={BookingsStyles.buttonIcon} />
                </button>
            </div>
        </div>
    );
};

export default RecentBookingsTable;

