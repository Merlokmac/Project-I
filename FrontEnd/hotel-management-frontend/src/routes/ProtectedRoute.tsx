// import React from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import { ROUTES } from '../constants';

// interface ProtectedRouteProps {
//   children: React.ReactNode;
//   allowedRoles?: number[];
// }

// export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
//   children, 
//   allowedRoles 
// }) => {
//   const { isAuthenticated, user, isLoading } = useAuth();

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (!isAuthenticated) {
//     return <Navigate to={ROUTES.LOGIN} replace />;
//   }

//   if (allowedRoles && user && !allowedRoles.includes(user.RoleID)) {
//     return <Navigate to={ROUTES.LOGIN} replace />;
//   }

//   return <>{children}</>;
// };