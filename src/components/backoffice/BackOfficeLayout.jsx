import Sidebar from "./Sidebar/Sidebar.jsx";
import './BackOffice.css';
import {Outlet} from "react-router";
import Skip from "./SkipLinks.jsx";

const BackOfficeLayout = () => {
    return (
        <>
            <Skip/>
            <main className="backOffice">
                <Sidebar/>
                <section className={"BackOfficeMain"} id={"backOfficeMain"}>
                    <Outlet/>
                </section>
            </main>
        </>
    );
};

export default BackOfficeLayout;