import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Register from "./pages/Register";
import SchoolRegister from "./pages/SchoolRegister";
import SchoolSetup from "./pages/SchoolSetup";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/school" element={<SchoolRegister />} />
        <Route path="/register/school/setup" element={<SchoolSetup />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;