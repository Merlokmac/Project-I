import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Public Pages
import WelcomePage from '../pages/WelcomePage';
import RoomsPage from '../pages/RoomsPage';

// Auth Pages
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';

// Manager Pages
import ManagerDashboard from '../pages/ManagerDashboard';
import RevenueReports from '../pages/RevenueReports';
import AccountManagementPage from '../pages/AccountManagementPage';
import EmployeeManagementPage from '../pages/EmployeeManagementPage';
import RoomManagementPage from '../pages/RoomManagementPage';
import RoomTypeManagementPage from '../pages/RoomTypeManagementPage';

// Receptionist Pages
import ReceptionistDashboard from '../pages/ReceptionistDashboard';
import BookingManagementPage from '../pages/BookingManagementPage';
import CheckInPage from '../pages/CheckInPage';
import CheckOutPage from '../pages/CheckOutPage';
import CreateBookingPage from '../pages/CreateBookingPage';

// Customer Pages
import CustomerDashboard from '../pages/CustomerDashboard';
import MyBookings from '../pages/MyBookings';
import ProfileSettings from '../pages/ProfileSettings';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }: any) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.RoleName)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="/rooms" element={<RoomsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Manager Routes */}
      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/accounts"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <AccountManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/employees"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <EmployeeManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/rooms"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <RoomManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/room-types"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <RoomTypeManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/bookings"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <BookingManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/reports"
        element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <RevenueReports />
          </ProtectedRoute>
        }
      />

      {/* Receptionist Routes */}
      <Route
        path="/receptionist"
        element={
          <ProtectedRoute allowedRoles={['Receptionist']}>
            <ReceptionistDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/bookings"
        element={
          <ProtectedRoute allowedRoles={['Receptionist']}>
            <BookingManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/create-booking"
        element={
          <ProtectedRoute allowedRoles={['Receptionist']}>
            <CreateBookingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/checkin"
        element={
          <ProtectedRoute allowedRoles={['Receptionist']}>
            <CheckInPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/checkout"
        element={
          <ProtectedRoute allowedRoles={['Receptionist']}>
            <CheckOutPage />
          </ProtectedRoute>
        }
      />

      {/* Customer Routes */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRoles={['Customer']}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/my-bookings"
        element={
          <ProtectedRoute allowedRoles={['Customer']}>
            <MyBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/profile"
        element={
          <ProtectedRoute allowedRoles={['Customer']}>
            <ProfileSettings />
          </ProtectedRoute>
        }
      />

      {/* Error Routes */}
      <Route
        path="/unauthorized"
        element={
          <div style={{ textAlign: 'center', marginTop: 100 }}>
            <h1>Unauthorized Access</h1>
            <p>You don't have permission to access this page.</p>
          </div>
        }
      />
      <Route
        path="*"
        element={
          <div style={{ textAlign: 'center', marginTop: 100 }}>
            <h1>404 - Page Not Found</h1>
          </div>
        }
      />
    </Routes>
  );
};

export default AppRoutes;