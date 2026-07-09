import {Navigate, Route, Routes} from "react-router";
import {lazy, Suspense} from "react";
import {getStoredRole, isStoredTokenValid} from "./utils/authSession";

// Imports des pages existantes
import Home from "./pages/Home/App";
import NosUnivers from "./pages/Home/Univers.jsx";
import Immersion from "./pages/Home/Immersion";
import AboutPage from "./pages/About/App";
import NotFound from "./pages/NotFound/App";
import TicketingV2 from "./pages/TicketV2/App";

import Login from "./pages/Auth/Login";
import Logout from "./pages/Auth/Logout";
import Register from "./pages/Auth/Register";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import Profile from "./pages/Auth/Profile/Profile";

import MentionsLegales from "./components/footer/MentionsLegal"; 
import ConditionsGenerales from "./components/footer/ConditionsGenerales";

import BackOfficeLayout from "./components/backoffice/BackOfficeLayout.jsx";
import BackOfficeDashboard from "./components/backoffice/BackOfficeDashboard.jsx";
import Users from "./pages/BackOffice/Users.jsx";
import Bookings from "./pages/BackOffice/Bookings.jsx";
import Footer from "./components/footer/footer.jsx";

// Game (lazy load)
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

function App() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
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