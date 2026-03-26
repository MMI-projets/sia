import BackOfficeStyles from './BackOffice.module.css';
import StatisticCard from "./Statistics/StatisticCard.jsx";
import {UserGroupIcon} from '@heroicons/react/24/solid'
import PageHeader from "./PageHeader/PageHeader.jsx";
import {buildApiEndpoints} from "../../utils/apiEndpoint.js";
import {useEffect} from "react";
import RecentBookingsTable from "./Bookings/RecentBookingsTable.jsx";

const USERS_ENDPOINT = buildApiEndpoints([
    import.meta.env.VITE_ADMIN_USERS_PATH ?? '/api/admin/users',
])[0];
const token = localStorage.getItem('token');
const readErrorPayload = async (response) => {
    try {
        const data = await response.json();
        return data.message || JSON.stringify(data);
    } catch (err) {
        return 'Unable to read error details : ' + err.message;
    }
}


const visitorsNumbers = async () => {
    try {
        const response = await fetch(USERS_ENDPOINT, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const details = await readErrorPayload(response);
            throw new Error(`GET ${USERS_ENDPOINT} failed (${response.status}): ${details}`);
        }
    } catch (err) {
        console.log(err);
    }
}

const BackOfficeDashboard = () => {
    let nbVisitors = 0;
    useEffect(() => {
        visitorsNumbers().then(r => console.log(r));
    }, []);

    return (
        <>
            <PageHeader title={"Dashboard"} description={"Overview of KPIs metrics and recent activity"}/>
            <section className={BackOfficeStyles.statistics}>
                <StatisticCard
                    title="Visiteurs"
                    icon={"👥"}
                    value={nbVisitors}
                    unit="units"
                    theme="blue"
                />
                <StatisticCard
                    title="Element Title"
                    icon={<UserGroupIcon className={BackOfficeStyles.statIcon}/>}
                    value={456}
                    unit="users"
                    theme="green"
                />
                <StatisticCard
                    title="Element Title"
                    icon={"📈"}
                    value={789}
                    unit="sales"
                    theme="orange"
                />
            </section>
            <section>
                <h2>
                    Billets récents
                </h2>
                <RecentBookingsTable />
            </section>
        </>
    );
};

export default BackOfficeDashboard;