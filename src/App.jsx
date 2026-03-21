import {Navigate, Route, Routes} from "react-router";
import {lazy, Suspense} from "react";

// Pages publiques
import Home from "./pages/Home/App";
import NotFound from "./pages/NotFound/App";
import Ticketing from "./pages/Ticketing/App";
import TicketingV2 from "./pages/TicketV2/App";
import ThemePage from "./pages/Themes/ThemePage";

// Auth pages
import AuthApp from "./pages/Auth/App";
import Login from "./pages/Auth/Login";
import Logout from "./pages/Auth/Logout";
import Register from "./pages/Auth/Register";
import ForgotPassword from "./pages/Auth/ForgotPassword";

// BackOffice (admin)
import BackOfficeLayout from "./components/backoffice/BackOfficeLayout.jsx";
import BackOfficeDashboard from "./components/backoffice/BackOfficeDashboard.jsx";
import Users from "./pages/BackOffice/Users.jsx";
import BackOfficeHome from "./pages/BackOffice/App.jsx";
import Footer from "./components/footer/footer.jsx";

// Game (lazy load)
const Experience = lazy(() => import("./pages/experience/App"));

// Styles
import "./App.css";
import "./fonts.css";

// ============ AUTH GUARDS ============

function isTokenValid(token) {
    if (!token) return false;
    try {   
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp && Date.now() / 1000 > payload.exp) {
            localStorage.removeItem("token");
            localStorage.removeItem("account");
            localStorage.removeItem("role");
            return false;
        }
        return true;
    } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("account");
        localStorage.removeItem("role");
        return false;
    }
}

function AdminRoute({children}) {
    const token = localStorage.getItem("token");
    const role = (() => {
        const explicitRole = localStorage.getItem("role");
        if (explicitRole) return explicitRole;

        try {
            const account = JSON.parse(localStorage.getItem("account") || "{}");
            return account?.role || "";
        } catch {
            return "";
        }
    })();

    if (!isTokenValid(token)) {
        return <Navigate to="/auth/login" replace/>;
    }

    if (role !== "admin") {
        return <Navigate to="/" replace/>;
    }

    return children;
}

// ============ MAIN APP ============

function App() {
    return (
        <Suspense fallback={null}>
            <>
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Home/>}/>
                    <Route
                        path="/immersion"
                        element={<ThemePage title="L'Immersion" description="Plongez dans les dispositifs immersifs de l'Agence pour observer comment le decor bascule de la fiction vers le reel."/>}
                    />
                    <Route
                        path="/planches"
                        element={<ThemePage title="Les Planches" description="Explorez les planches originales et leur construction narrative pour comprendre les choix de mise en scene et de regard."/>}
                    />
                    <Route
                        path="/miroir"
                        element={<ThemePage title="Le Miroir" description="Cette section confronte les representions de la BD avec des references historiques afin de mettre en lumiere les ecarts."/>}
                    />
                    <Route
                        path="/decodage"
                        element={<ThemePage title="Le Decodage" description="Decryptez les symboles, cadrages et stereotypes visuels pour lire les oeuvres avec un oeil critique et contextualise."/>}
                    />
                    <Route
                        path="/heritage"
                        element={<ThemePage title="L'Heritage" description="Retrouvez l'impact de ces recits sur notre imaginaire collectif et les nouvelles pistes proposees par l'exposition."/>}
                    />

                    {/* Auth */}
                    <Route path="/auth" element={<AuthApp/>}>
                        <Route index element={<Navigate to="login" replace/>}/>
                        <Route path="login" element={<Login/>}/>
                        <Route path="logout" element={<Logout/>}/>
                        <Route path="register" element={<Register/>}/>
                        <Route path="forgot-password" element={<ForgotPassword/>}/>
                    </Route>

                    {/* Redirects for old paths */}
                    <Route path="/login" element={<Navigate to="/auth/login" replace/>}/>
                    <Route path="/register" element={<Navigate to="/auth/register" replace/>}/>
                    <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace/>}/>

                    {/* Experience - public */}
                    <Route path="/experience" element={<Experience/>}/>

                    {/* Ticketing - public */}
                    <Route path="/billetterie" element={<Ticketing/>}/>
                    <Route path="/billetterie/:offerType" element={<Ticketing/>}/>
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
                        <Route path="experience" element={<BackOfficeHome/>}/>
                    </Route>

                    {/* 404 */}
                    <Route path="*" element={<NotFound/>}/>
                </Routes>
                <Footer/>
            </>
        </Suspense>
    );
}

export default App;