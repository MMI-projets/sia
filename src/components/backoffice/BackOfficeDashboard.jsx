import BackOfficeStyles from './BackOffice.module.css';
import StatisticCard from "./Statistics/StatisticCard.jsx";
import {UserGroupIcon} from '@heroicons/react/24/solid'

const BackOfficeDashboard = () => {
    return (
        <>
            <div>
                <h1>Dashboard</h1>
            </div>
            <section className={BackOfficeStyles.statistics}>
                <StatisticCard
                    title="Element Title"
                    icon={"✨"}
                    value={123}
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

            </section>
        </>
    );
};

export default BackOfficeDashboard;