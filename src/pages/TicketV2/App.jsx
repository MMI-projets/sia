import { useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import "../../styles/ticketing.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import TicketingView from "../Ticketing/TicketingView";
import { useTicketingController } from "./hooks/useTicketingController";

const V2_BASE_PATH = "/v2/billeterie";

export default function TicketingV2() {
  const navigate = useNavigate();
  const location = useLocation();
  const { offerType } = useParams();
  const isKnownOffer = offerType === "standard" || offerType === "premium";
  const isOfferPage = Boolean(offerType) && isKnownOffer;

  const controller = useTicketingController({
    offerType,
    isOfferPage,
    locationSearch: location.search,
    navigate,
    basePath: V2_BASE_PATH,
  });

  // Point 8 : chaque étape du tunnel doit tenir dans l'écran. La navbar est
  // hors périmètre (on ne peut pas lui fixer une hauteur), donc on mesure sa
  // hauteur réelle pour que le calc(100dvh - ...) de ticketing.css soit exact
  // plutôt qu'une estimation — et reste juste si sa hauteur change (menu
  // mobile déplié, police système plus grande, etc).
  const navbarWrapRef = useRef(null);

  useEffect(() => {
    const header = navbarWrapRef.current?.querySelector("header");
    if (!header) {
      return undefined;
    }

    const updateNavbarHeight = () => {
      // offsetHeight n'inclut pas la marge basse de la navbar (module hors
      // périmètre) : sans elle, l'étape déborde de sa propre marge et pousse
      // un résidu de scroll de page derrière son dos.
      const marginBottom = Number.parseFloat(getComputedStyle(header).marginBottom) || 0;
      document.documentElement.style.setProperty("--tk-navbar-h", `${header.offsetHeight + marginBottom}px`);
    };

    updateNavbarHeight();
    const observer = new ResizeObserver(updateNavbarHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={navbarWrapRef}>
        <SiteNavbar backgroundColor="#ebebed" compact />
      </div>
      <TicketingView
        basePath={V2_BASE_PATH}
        isOfferPage={isOfferPage}
        navigate={navigate}
        {...controller}
      />
    </>
  );
}
