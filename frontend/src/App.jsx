import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateRequest from './pages/CreateRequest';
import MyRequests from './pages/MyRequests';
import RequestDetail from './pages/RequestDetail';
import PendingApprovals from './pages/PendingApprovals';
import OrgChart from './pages/OrgChart';
import WorkflowConfig from './pages/WorkflowConfig';
import UsersManagement from './pages/UsersManagement';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests/new"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <CreateRequest />
                </Dashboard>
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests/mine"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <MyRequests />
                </Dashboard>
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <RequestDetail />
                </Dashboard>
              </ProtectedRoute>
            }
          />

          <Route
            path="/approvals"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <PendingApprovals />
                </Dashboard>
              </ProtectedRoute>
            }
          />

          <Route
            path="/departments"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <OrgChart />
                </Dashboard>
              </ProtectedRoute>
            }
          />

          <Route
            path="/workflows"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <WorkflowConfig />
                </Dashboard>
              </ProtectedRoute>
            }
          />

          <Route
            path="/users-management"
            element={
              <ProtectedRoute>
                <Dashboard>
                  <UsersManagement />
                </Dashboard>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;