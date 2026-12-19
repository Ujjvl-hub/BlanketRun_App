import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import StockPage from "./pages/StockPage";
import SheltersPage from "./pages/SheltersPage";
import PickupsPage from "./pages/PickupsPage";
import MyPickupsPage from "./pages/MyPickupsPage";
import AiDeskPage from "./pages/AiDeskPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        {/* Requires a logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="stock" element={<StockPage />} />
            <Route path="shelters" element={<SheltersPage />} />
            <Route path="pickups" element={<PickupsPage />} />
            <Route path="my-pickups" element={<MyPickupsPage />} />
            <Route path="ai-desk" element={<AiDeskPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}