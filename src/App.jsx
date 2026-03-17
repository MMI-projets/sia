import { Navigate, Route, Routes } from "react-router";
import Home from "./pages/Home/App";
import Experience from "./pages/experience/App";
import NotFound from "./pages/NotFound/App";
import AuthApp from "./pages/Auth/App";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import BackOfficeHome from "./pages/BackOffice/App.jsx";
import Users from "./pages/BackOffice/Users.jsx";
import BackOfficeLayout from "./components/backoffice/BackOfficeLayout.jsx";
import BackOfficeDashboard from "./components/backoffice/BackOfficeDashboard.jsx";
import "./App.css";
import "./fonts.css";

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

function PrivateRoute({ children }) {
    const token = localStorage.getItem("token");

    if (!isTokenValid(token)) {
        return <Navigate to="/auth/login" replace />;
    }

    return children;
}

function AdminRoute({ children }) {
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
        return <Navigate to="/auth/login" replace />;
    }

    if (role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    return (
        <>
            <Routes>
                <Route path="/" element={<Home />} />

                {/* Auth */}
                <Route path="/auth" element={<AuthApp />}>
                    <Route index element={<Navigate to="login" replace />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                    <Route path="forgot-password" element={<ForgotPassword />} />
                </Route>
                <Route path="/login" element={<Navigate to="/auth/login" replace />} />
                <Route path="/register" element={<Navigate to="/auth/register" replace />} />
                <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />

                {/* Experience (protégée) */}
                <Route
                    path="/experience"
                    element={
                        <PrivateRoute>
                            <Experience />
                        </PrivateRoute>
                    }
                />

                {/* Back-office (admin uniquement) */}
                <Route
                    path="backoffice"
                    element={
                        <AdminRoute>
                            <BackOfficeLayout />
                        </AdminRoute>
                    }
                >
                    <Route index element={<BackOfficeDashboard />} />
                    <Route path="users" element={<Users />} />
                    <Route path="experience" element={<BackOfficeHome />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </>
    );
}

export default App;