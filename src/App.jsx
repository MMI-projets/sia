import {Navigate, Route, Routes} from "react-router";
import {lazy, Suspense} from "react";

// Pages publiques
import Home from "./pages/Home/App";
import NotFound from "./pages/NotFound/App";
import Ticketing from "./pages/Ticketing/App";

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

function PrivateRoute({children}) {
    const token = localStorage.getItem("token");

    if (!isTokenValid(token)) {
        return <Navigate to="/auth/login" replace/>;
    }

    return children;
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
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<Home/>}/>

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

                {/* Experience - protected (requires auth) */}
                <Route
                    path="/experience"
                    element={
                        <PrivateRoute>
                            <Experience/>
                        </PrivateRoute>
                    }
                />

                {/* Ticketing - public */}
                <Route path="/billetterie" element={<Ticketing/>}/>
                <Route path="/billetterie/:offerType" element={<Ticketing/>}/>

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
        </Suspense>
    );
}

export default App;