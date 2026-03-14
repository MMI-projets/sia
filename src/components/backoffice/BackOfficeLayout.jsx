import Sidebar from "./Sidebar/Sidebar.jsx";
import './BackOffice.css';
import {Outlet} from "react-router";

const BackOfficeLayout = () => {
  return (
    <main className="backOffice">
      <Sidebar />
      <section className={"BackOfficeMain"}>
          <Outlet />
      </section>
    </main>
  );
};

export default BackOfficeLayout;