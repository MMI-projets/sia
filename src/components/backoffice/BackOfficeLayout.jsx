import Sidebar from "./Sidebar/Sidebar.jsx";
import BackOfficeStyles from './BackOffice.module.css';
import {Outlet} from "react-router";
import Skip from "./SkipLinks.jsx";

const BackOfficeLayout = () => {
    return (
        <>
            <Skip/>
            <main className={BackOfficeStyles.backOffice}>
                <Sidebar/>
                <section className={BackOfficeStyles.BackOfficeMain} id={"backOfficeMain"}>
                    <Outlet/>
                </section>
            </main>
        </>
    );
};

export default BackOfficeLayout;