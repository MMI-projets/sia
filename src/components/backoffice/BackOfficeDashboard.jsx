import PageHeader from "./PageHeader/PageHeader.jsx";
import RecentBookingsTable from "./Bookings/RecentBookingsTable.jsx";
import RecentUsersTable from "./Users/RecentUsersTable.jsx";
import BackOfficeSection from "./BackOfficeSection";
import Alert from "./Alert/Alert.jsx";

const BackOfficeDashboard = () => {
    return (
        <>
            <PageHeader title="Dashboard" description="Overview of recent activity" />

            <BackOfficeSection title="Utilisateurs récents" description="Aperçu des derniers inscrits sur la plateforme.">
                <RecentUsersTable />
            </BackOfficeSection>

            <BackOfficeSection title="Billets récents" description="Dernières réservations effectuées.">
                <RecentBookingsTable />
            </BackOfficeSection>
        </>
    );
};

export default BackOfficeDashboard;