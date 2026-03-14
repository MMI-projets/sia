import {Routes, Route} from "react-router";
import Home from "./pages/Home/App";
import Experience from "./pages/experience/App";
import NotFound from "./pages/NotFound/App";
import BackOfficeHome from "./pages/BackOffice/App.jsx";
import "./App.css"
import "./fonts.css"

function App() {
    return (
        <>
            <Routes>
                <Route path="/" element={<Home/>}/>
                <Route path="/experience" element={<Experience/>}/>
                <Route path="*" element={<NotFound/>}/>
                <Route path="BackOffice" element={<BackOfficeHome/>}>
                    <Route path="BackOffice/users" element={<BackOfficeHome/>}/>
                    <Route path="BackOffice/experience" element={<BackOfficeHome/>}/>
                </Route>
            </Routes>
        </>
    )
}

export default App
