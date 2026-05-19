import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layout/AppLayout';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { AdminAuditPage } from '../features/admin/AdminAuditPage';
import { AdminMerchantDetailsPage } from '../features/admin/AdminMerchantDetailsPage';
import { AdminQueuePage } from '../features/admin/AdminQueuePage';
import { RiskDashboardPage } from '../features/admin/RiskDashboardPage';
import { MerchantDashboardPage } from '../features/dashboard/MerchantDashboardPage';
import { WebhookConfigPage } from '../features/dashboard/WebhookConfigPage';
import { OnboardingPage } from '../features/onboarding/OnboardingPage';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route element={<ProtectedRoute anyOf={['merchant:view']} />}>
            <Route path="/dashboard" element={<MerchantDashboardPage />} />
          </Route>
          <Route element={<ProtectedRoute anyOf={['merchant:update']} />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/webhooks" element={<WebhookConfigPage />} />
          </Route>
          <Route element={<ProtectedRoute anyOf={['merchant:approve']} />}>
            <Route path="/admin/queue" element={<AdminQueuePage />} />
            <Route path="/admin/merchants/:merchantId" element={<AdminMerchantDetailsPage />} />
            <Route path="/admin/risk" element={<RiskDashboardPage />} />
          </Route>
          <Route element={<ProtectedRoute anyOf={['audit:view']} />}>
            <Route path="/admin/audit" element={<AdminAuditPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
