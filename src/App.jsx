import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from './pages/Home';
import TableOverview from './pages/TableOverview';
import AddTableForm from './pages/AddTableForm';
import UpdateTableForm from './pages/UpdateTableForm';
import ReservationScreen from './pages/ReservationScreen';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import NotificationPage from './pages/NotificationPage';


function App() {

  return (
    <>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/Login" element={<LoginPage />} />
          <Route path="/Register" element={<RegisterPage />} />

          {/* Private routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<>
                <Navbar />
                <Outlet />
            </>}>
              <Route path="/" element={<Home />} />
              <Route path="/Notification" element={<NotificationPage />} />

              <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
                  <Route path="/Reservation" element={<ReservationScreen />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE", "ADMIN"]} />}>
                  <Route path="/TableOverview" element={<TableOverview />} />
              </Route>
              <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE", "ADMIN"]} />}>
                  <Route path="/TableOverview/Add" element={<AddTableForm />} />
              </Route>
              <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE", "ADMIN"]} />}>
                  <Route path="/TableOverview/Update/:tableNumber" element={<UpdateTableForm />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
    </>
  )
}

export default App