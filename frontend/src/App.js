import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/lib/auth";
import AppLayout from "@/components/layout/AppLayout";

import LoginPage from "@/pages/LoginPage";
import RoleSelectionPage from "@/pages/RoleSelectionPage";
import LogoutPage from "@/pages/LogoutPage";

import ExecutiveDashboard from "@/pages/dashboards/ExecutiveDashboard";
import DepartmentDashboard from "@/pages/dashboards/DepartmentDashboard";
import UsageAnalytics from "@/pages/dashboards/UsageAnalytics";
import AiReadinessDashboard from "@/pages/dashboards/AiReadinessDashboard";

import MarketplacePage from "@/pages/datasets/MarketplacePage";
import AdvancedSearchPage from "@/pages/datasets/AdvancedSearchPage";
import SearchResultsPage from "@/pages/datasets/SearchResultsPage";
import DatasetDetailsPage from "@/pages/datasets/DatasetDetailsPage";
import DatasetComparisonPage from "@/pages/datasets/DatasetComparisonPage";

import OnboardingWizard from "@/pages/onboarding/OnboardingWizard";

import ApprovalInbox from "@/pages/approval/ApprovalInbox";
import ApprovalReview from "@/pages/approval/ApprovalReview";

import MetadataRepository from "@/pages/governance/MetadataRepository";
import DataLineagePage from "@/pages/governance/DataLineagePage";
import ComplianceDashboard from "@/pages/governance/ComplianceDashboard";
import AuditLogsPage from "@/pages/governance/AuditLogsPage";

import MyDatasetsPage from "@/pages/consumption/MyDatasetsPage";
import DownloadsPage from "@/pages/consumption/DownloadsPage";
import ApiExplorerPage from "@/pages/consumption/ApiExplorerPage";
import AccessRequestsPage from "@/pages/consumption/AccessRequestsPage";

import UserManagementPage from "@/pages/admin/UserManagementPage";
import DepartmentManagementPage from "@/pages/admin/DepartmentManagementPage";
import MasterDataPage from "@/pages/admin/MasterDataPage";
import PlatformSettingsPage from "@/pages/admin/PlatformSettingsPage";

import AiCopilotPage from "@/pages/copilot/AiCopilotPage";

function Protected({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RoleGate({ children }) {
  const { user, role } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!role) return <Navigate to="/role-select" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/role-select" element={<Protected><RoleSelectionPage /></Protected>} />
          <Route path="/logout" element={<LogoutPage />} />

          <Route element={<RoleGate><AppLayout /></RoleGate>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<ExecutiveDashboard />} />
            <Route path="/dashboards/department" element={<DepartmentDashboard />} />
            <Route path="/dashboards/usage" element={<UsageAnalytics />} />
            <Route path="/dashboards/ai-readiness" element={<AiReadinessDashboard />} />

            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/search" element={<AdvancedSearchPage />} />
            <Route path="/search/results" element={<SearchResultsPage />} />
            <Route path="/datasets/compare" element={<DatasetComparisonPage />} />
            <Route path="/datasets/:id" element={<DatasetDetailsPage />} />

            <Route path="/onboarding" element={<OnboardingWizard />} />

            <Route path="/approvals" element={<ApprovalInbox />} />
            <Route path="/approvals/:id" element={<ApprovalReview />} />

            <Route path="/governance/metadata" element={<MetadataRepository />} />
            <Route path="/governance/lineage" element={<DataLineagePage />} />
            <Route path="/governance/compliance" element={<ComplianceDashboard />} />
            <Route path="/governance/audit" element={<AuditLogsPage />} />

            <Route path="/my/datasets" element={<MyDatasetsPage />} />
            <Route path="/my/downloads" element={<DownloadsPage />} />
            <Route path="/my/api" element={<ApiExplorerPage />} />
            <Route path="/my/access" element={<AccessRequestsPage />} />

            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/departments" element={<DepartmentManagementPage />} />
            <Route path="/admin/master-data" element={<MasterDataPage />} />
            <Route path="/admin/settings" element={<PlatformSettingsPage />} />

            <Route path="/copilot" element={<AiCopilotPage />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster richColors position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
