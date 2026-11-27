import {Navigate, Route, Routes} from "react-router";
import {lazy, Suspense} from "react";
import {useTranslation} from "react-i18next";
import {getStoredRole, isStoredTokenValid} from "./utils/authSession";

// La home est la page d'atterrissage : elle reste en import statique.
import Home from "./pages/Home/App";
import NotFound from "./pages/NotFound/App";
import Footer from "./components/footer/footer.jsx";

// Tout le reste est chargé à la demande. Sans cela, visiter /billetterie
// téléchargeait aussi le code du jeu, du back-office et des pages légales.
const NosUnivers = lazy(() => import("./pages/Home/Univers.jsx"));
const Immersion = lazy(() => import("./pages/Home/Immersion"));
const AboutPage = lazy(() => import("./pages/About/App"));
const TicketingV2 = lazy(() => import("./pages/TicketV2/App"));

const Login = lazy(() => import("./pages/Auth/Login"));
const Logout = lazy(() => import("./pages/Auth/Logout"));
const Register = lazy(() => import("./pages/Auth/Register"));
const ForgotPassword = lazy(() => import("./pages/Auth/ForgotPassword"));
const Profile = lazy(() => import("./pages/Auth/Profile/Profile"));

const MentionsLegales = lazy(() => import("./components/footer/MentionsLegal"));
const Confidentialite = lazy(() => import("./components/footer/Confidentialite"));
const ConditionsGenerales = lazy(() => import("./components/footer/ConditionsGenerales"));

const BackOfficeLayout = lazy(() => import("./components/backoffice/BackOfficeLayout.jsx"));
const BackOfficeDashboard = lazy(() => import("./components/backoffice/BackOfficeDashboard.jsx"));
const Users = lazy(() => import("./pages/BackOffice/Users.jsx"));
const Bookings = lazy(() => import("./pages/BackOffice/Bookings.jsx"));

const Experience = lazy(() => import("./pages/experience/App"));

import "./App.css";
import "./fonts.css";

// Gardes purement UI : la vraie autorisation est faite par l'API.
const ProtectedRoute = ({children}) => {
    if (!isStoredTokenValid()) {
        return <Navigate to="/login" replace/>;
    }
    return children;
};

const AdminRoute = ({children}) => {
    if (!isStoredTokenValid()) {
        return <Navigate to="/login" replace/>;
    }
    if (getStoredRole() !== 'admin') {
        return <Navigate to="/" replace/>;
    }
    return children;
};

function RouteFallback() {
    const {t} = useTranslation();
    return <div className="route-fallback" role="status">{t("common.loading")}</div>;
}

function App() {
    return (
        <Suspense fallback={<RouteFallback/>}>
            <div className="app-container">
                <main className="content">
                    <Routes>
                        {/* Routes principales */}
                        <Route path="/" element={<Home/>}/>
                        <Route path="/univers" element={<NosUnivers/>}/>
                        <Route path="/immersion" element={<Immersion/>}/>
                        <Route path="/planches" element={<Immersion/>}/>
                        <Route path="/miroir" element={<Immersion/>}/>
                        <Route path="/decodage" element={<Immersion/>}/>
                        <Route path="/a-propos" element={<AboutPage/>}/>

                        {/* --- NOUVELLES ROUTES LÉGALES --- */}
                        <Route path="/mentions-legales" element={<MentionsLegales />} />
                        <Route path="/confidentialite" element={<Confidentialite />} />
                        <Route path="/conditions-generales" element={<ConditionsGenerales />} />
                        {/* --------------------------------- */}

                        {/* Authentification */}
                        <Route path="/login" element={<Login/>}/>
                        <Route path="/register" element={<Register/>}/>
                        <Route path="/logout" element={<Logout/>}/>
                        <Route path="/forgot-password" element={<ForgotPassword/>}/>
                        
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <Profile/>
                                </ProtectedRoute>
                            }
                        />

                        {/* Expérience Interactive */}
                        <Route
                            path="/experience"
                            element={<Experience/>}
                        />

                        {/* Billetterie (toutes les variantes de chemin) */}
                        <Route path="/billetterie" element={<TicketingV2/>}/>
                        <Route path="/billetterie/:offerType" element={<TicketingV2/>}/>
                        <Route path="/v2/billeterie" element={<TicketingV2/>}/>
                        <Route path="/v2/billeterie/:offerType" element={<TicketingV2/>}/>
                        <Route path="/v2/billetterie" element={<TicketingV2/>}/>
                        <Route path="/v2/billetterie/:offerType" element={<TicketingV2/>}/>

                        {/* Back-office - admin only */}
                        <Route
                            path="backoffice"
                            element={
                                <AdminRoute>
                                    <BackOfficeLayout/>
                                </AdminRoute>
                            }
                        >
                            <Route index element={<BackOfficeDashboard/>}/>
                            <Route path="users" element={<Users/>}/>
                            <Route path="bookings" element={<Bookings/>}/>
                        </Route>

                        {/* 404 - Doit rester à la fin */}
                        <Route path="*" element={<NotFound/>}/>
                    </Routes>
                </main>
                <Footer/>
            </div>
        </Suspense>
    );
}

export default App;