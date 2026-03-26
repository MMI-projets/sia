import { useState, useMemo } from 'react';
import { useBookings } from '../../../hooks/useBookings';
import { generateTicketsPdf } from '../../../pages/TicketV2/services/ticketPdf';
import Table from '../Table/Table';
import TableStyles from '../Table/Table.module.css';
import BookingsStyles from './Bookings.module.css';
import BookingsFilters from './BookingsFilters';
import { ArrowDownTrayIcon } from '@heroicons/react/24/solid';

function formatBookingDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString();
}

function formatBookingTime(value) {
    if (!value) return '-';
    return value;
}

const BookingsTable = () => {
    const { bookings, loading, error } = useBookings();
    const [downloadingId, setDownloadingId] = useState(null);
    const [downloadError, setDownloadError] = useState(null);
    const [filters, setFilters] = useState({
        statuses: [],
        types: [],
        dateFrom: '',
        dateTo: '',
        searchTerm: '',
    });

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
                {loading ? null : (
                    <div className={BookingsStyles.bookingsTableContainer}>
                        <BookingsFilters filters={filters} onFiltersChange={setFilters} />
                        <Table data={filteredBookings} columns={COLUMNS} keyField="id" />
                    </div>
                )}
            </>
        );
    }

    if (loading) return <div className={BookingsStyles.loadingMessage}>Chargement des réservations...</div>;
    if (error) return <div className={BookingsStyles.errorMessage}>Erreur : {error}</div>;
    if (bookings.length === 0) return <div className={BookingsStyles.emptyMessage}>Aucune réservation</div>;

    return (
        <div className={BookingsStyles.bookingsTableContainer}>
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

