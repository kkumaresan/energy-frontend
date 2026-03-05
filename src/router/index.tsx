import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute.tsx";
import { AppLayout } from "../components/layout/AppLayout.tsx";
import { LoginPage } from "../features/auth/LoginPage.tsx";
import { DashboardPage } from "../features/dashboard/DashboardPage.tsx";
import { DevicesPage } from "../features/devices/DevicesPage.tsx";
import { DeviceDetailPage } from "../features/devices/DeviceDetailPage.tsx";
import { DeviceFormPage } from "../features/devices/DeviceFormPage.tsx";
import { EnergyPage } from "../features/energy/EnergyPage.tsx";
import { MLInsightsPage } from "../features/ml/MLInsightsPage.tsx";
import { OptimizationPage } from "../features/optimization/OptimizationPage.tsx";
import { AlertsPage } from "../features/alerts/AlertsPage.tsx";
import { AlertRulesPage } from "../features/alerts/AlertRulesPage.tsx";
import { UsersPage } from "../features/admin/UsersPage.tsx";
import { SettingsPage } from "../features/admin/SettingsPage.tsx";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "devices", element: <DevicesPage /> },
      {
        path: "devices/new",
        element: (
          <ProtectedRoute minRole="plant_manager">
            <DeviceFormPage />
          </ProtectedRoute>
        ),
      },
      { path: "devices/:id", element: <DeviceDetailPage /> },
      {
        path: "devices/:id/edit",
        element: (
          <ProtectedRoute minRole="plant_manager">
            <DeviceFormPage />
          </ProtectedRoute>
        ),
      },
      { path: "energy", element: <EnergyPage /> },
      { path: "ml", element: <MLInsightsPage /> },
      { path: "optimization", element: <OptimizationPage /> },
      { path: "alerts", element: <AlertsPage /> },
      {
        path: "alerts/rules",
        element: (
          <ProtectedRoute minRole="plant_manager">
            <AlertRulesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "admin/users",
        element: (
          <ProtectedRoute minRole="admin">
            <UsersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "admin/settings",
        element: (
          <ProtectedRoute minRole="admin">
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
