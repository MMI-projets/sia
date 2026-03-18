import { Outlet } from "react-router";
import SiteNavbar from "../../components/SiteNavbar";

export default function AuthApp() {
  return (
    <>
      <SiteNavbar backgroundColor="#f5f5f5" />
      <Outlet />
    </>
  );
}