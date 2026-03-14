import {Routes, Route} from "react-router";
import Home from "./pages/Home/App";
import Experience from "./pages/experience/App";
import NotFound from "./pages/NotFound/App";
import BackOfficeHome from "./pages/BackOffice/App.jsx";
import Users from "./pages/BackOffice/Users.jsx";
import BackOfficeLayout from "./components/backoffice/BackOfficeLayout.jsx";
import BackOfficeDashboard from "./components/backoffice/BackOfficeDashboard.jsx";
import "./App.css"
import "./fonts.css"

function App() {
    return (
        <>
            <Routes>
                <Route path="/" element={<Home/>}/>
                <Route path="/experience" element={<Experience/>}/>
                <Route path="*" element={<NotFound/>}/>
                <Route path="backoffice" element={<BackOfficeLayout />}>
                    <Route index element={<BackOfficeDashboard />} />
                    <Route path="users" element={<Users />} />
                    <Route path="experience" element={<BackOfficeHome />} />
                </Route>
            </Routes>
        </>
    )
}

export default App
