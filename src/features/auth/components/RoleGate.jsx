import React from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';

export const RoleGate = ({ allowedRoles = [], children, fallback = null }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) return fallback;

  const userRoles = Array.isArray(user.roles) ? user.roles : [user.role];
  const hasPermission = allowedRoles.some(
    (r) => userRoles.includes(r) || (r === 'ROLE_ADMIN' && user.role === 'ADMIN')
  );

  if (!hasPermission) return fallback;

  return children;
};

export default RoleGate;
