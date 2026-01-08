import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Login from "./pages/auth/Login.tsx";
import Register from "./pages/auth/Register.tsx";
import ForgotPass from "./pages/auth/ForgotPass.tsx";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateTest from "./pages/creating/CreateTest";

// New Import for taking the test
import TakeTest from "./pages/taking/TakeTest";

function App() {
    return (
        <Router>
            <div className="flex">
                <Sidebar />
                <div className="flex-1">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot-password" element={<ForgotPass />} />

                        <Route
                            path="/dashboard"
                            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
                        />
                        <Route
                            path="/notifications"
                            element={<ProtectedRoute><Notifications /></ProtectedRoute>}
                        />
                        <Route
                            path="/profile"
                            element={<ProtectedRoute><Profile /></ProtectedRoute>}
                        />
                        <Route
                            path="/main-info"
                            element={<ProtectedRoute><CreateTest /></ProtectedRoute>}
                        />

                        {/* Route for taking the test.
                            Does NOT require ProtectedRoute because anyone with the link can take it.
                        */}
                        <Route path="/take-test/:testId" element={<TakeTest />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;