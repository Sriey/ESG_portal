
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import DataEntry from "./pages/DataEntry";
import Reports from "./pages/Reports";
import DataVisualization from "./pages/DataVisualization";
import Sites from "./pages/Sites";
import About from "./pages/About";
import ResetPassword from "./pages/ResetPassword";
import UpdatePassword from "./pages/UpdatePassword";
import Approval from "./pages/Approval";
import AdminSites from "./pages/admin/AdminSites";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminFactors from "./pages/admin/AdminFactors";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <Layout>{children}</Layout>;
}

function UserProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, userSites } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Check permissions based on role and site assignments
  const currentPath = window.location.pathname;
  
  // Admin has access to everything
  if (profile?.role === 'admin') {
    return <Layout>{children}</Layout>;
  }
  
  // Approvers have access to approval and sites pages (for their assigned sites)
  if (profile?.role === 'approver') {
    const approverAllowedPaths = ['/dashboard', '/data-entry', '/sites', '/approval', '/about'];
    if (!approverAllowedPaths.includes(currentPath)) {
      return <Navigate to="/dashboard" replace />;
    }
    return <Layout>{children}</Layout>;
  }
  
  // Regular users can only access dashboard, data-entry, and about
  const userAllowedPaths = ['/dashboard', '/data-entry', '/about'];
  if (!userAllowedPaths.includes(currentPath)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route
              path="/auth"
              element={
                <PublicRoute>
                  <Auth />
                </PublicRoute>
              }
            />
            <Route
              path="/reset-password"
              element={
                <PublicRoute>
                  <ResetPassword />
                </PublicRoute>
              }
            />
            <Route
              path="/update-password"
              element={
                <PublicRoute>
                  <UpdatePassword />
                </PublicRoute>
              }
            />
            
            {/* Routes accessible to all authenticated users */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/data-entry"
              element={
                <ProtectedRoute>
                  <DataEntry />
                </ProtectedRoute>
              }
            />
            <Route
              path="/about"
              element={
                <ProtectedRoute>
                  <About />
                </ProtectedRoute>
              }
            />
            
            {/* Routes accessible to approvers and admins */}
            <Route
              path="/sites"
              element={
                <UserProtectedRoute>
                  <Sites />
                </UserProtectedRoute>
              }
            />
            <Route
              path="/approval"
              element={
                <UserProtectedRoute>
                  <Approval />
                </UserProtectedRoute>
              }
            />
            
            {/* Admin-only routes */}
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <Reports />
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/data-visualization"
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <DataVisualization />
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/sites"
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <AdminSites />
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <AdminUsers />
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <AdminSettings />
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/factors"
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <AdminFactors />
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
            
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
