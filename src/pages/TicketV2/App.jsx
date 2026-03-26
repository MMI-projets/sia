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

  return (
    <>
      <SiteNavbar backgroundColor="#ebebed" />
      <TicketingView
        basePath={V2_BASE_PATH}
        isOfferPage={isOfferPage}
        navigate={navigate}
        {...controller}
      />
    </>
  );
}

