import SiteNavbar from "../../components/nav-bar/SiteNavbar";

export default function NotFound() {
  return (
    <>
      <SiteNavbar backgroundColor="#ffffff" />
      <main style={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
        <h1>Page non trouvée</h1>
      </main>
    </>
  );
}