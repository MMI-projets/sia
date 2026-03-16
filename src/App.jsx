import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router";
import Home from "./pages/Home/App";
import NotFound from "./pages/NotFound/App";
import Ticketing from "./pages/Ticketing/App";

const Experience = lazy(() => import("./pages/experience/App"));

function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/billetterie" element={<Ticketing />} />
        <Route path="/billetterie/:offerType" element={<Ticketing />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}

export default App
