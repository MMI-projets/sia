import PageHeader from "./PageHeader/PageHeader.jsx";
import RecentBookingsTable from "./Bookings/RecentBookingsTable.jsx";
import RecentUsersTable from "./Users/RecentUsersTable.jsx";

const BackOfficeDashboard = () => {
    return (
        <>
            <PageHeader title={"Dashboard"} description={"Overview of recent activity"}/>
            
            <section style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: '600', color: '#1f2937' }}>
                    Utilisateurs récents
                </h2>
                <RecentUsersTable />
            </section>

            <section>
                <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: '600', color: '#1f2937' }}>
                    Billets récents
                </h2>
                <RecentBookingsTable />
            </section>
        </>
    );
};

export default BackOfficeDashboard;