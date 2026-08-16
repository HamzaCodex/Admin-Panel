import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { Login } from "./pages/Login";
import { SuperAdminFirms } from "./pages/superAdminFirms";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { FirmLayout } from "./components/FirmLayout";
import FirmSettings from "./pages/Firm/FirmSettings";
import FirmSources from "./pages/Firm/FirmSources";
import FirmLeads from "./pages/Firm/FirmLeads";
import FirmEmbedCode from "./pages/Firm/FirmEmbedCode";
import FirmLeadDetail from "./pages/Firm/FirmLeadDetail";
import FirmPassword from "./pages/Firm/FirmPassword";
import ForgotPassword from "./pages/Firm/ForgotPassword";
import SetPassword from "./pages/Firm/SetPassword";

function RoleRedirect() {
  const { role } = useAuth();
  if (role === "super_admin")
    return <Navigate to="/super-admin/firms" replace />;
  if (role === "firm_admin") return <Navigate to="/firm/settings" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/set-password" element={<SetPassword />} />
          <Route path="/" element={<RoleRedirect />} />
          <Route
            path="/super-admin/firms"
            element={
              <ProtectedRoute role="super_admin">
                <SuperAdminFirms />
              </ProtectedRoute>
            }
          />
          <Route
            path="/firm"
            element={
              <ProtectedRoute role="firm_admin">
                <FirmLayout />
              </ProtectedRoute>
            }
          >
            <Route path="settings" element={<FirmSettings />} />
            <Route path="sources" element={<FirmSources />} />
            <Route path="leads" element={<FirmLeads />} />
            <Route path="embed-code" element={<FirmEmbedCode />} />
            <Route path="leads/:id" element={<FirmLeadDetail />} />
            <Route path="password" element={<FirmPassword />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
