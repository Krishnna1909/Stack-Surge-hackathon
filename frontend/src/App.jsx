import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import EmployeeLoginPage from './pages/EmployeeLoginPage';
import EmployeeDashboardPage from './pages/EmployeeDashboardPage';
import ApplicationReviewPage from './pages/ApplicationReviewPage';
import { getStoredUser } from './services/employeeService';

function RequireEmployee({ children }) {
  const user = getStoredUser();
  if (!user) {
    return <Navigate to="/employee/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/employee/login" element={<EmployeeLoginPage />} />
        <Route
          path="/employee/dashboard"
          element={
            <RequireEmployee>
              <EmployeeDashboardPage />
            </RequireEmployee>
          }
        />
        <Route
          path="/employee/applications/:id"
          element={
            <RequireEmployee>
              <ApplicationReviewPage />
            </RequireEmployee>
          }
        />
        <Route path="*" element={<Navigate to="/employee/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
