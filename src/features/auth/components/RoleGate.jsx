import React from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { hasRole } from '../../../utils/rbac.js';

/**
 * RoleGate — declarative role-based conditional rendering.
 * 
 * Usage:
 *   <RoleGate roles={['ROLE_ADMIN']}>          — shows only for admins
 *   <RoleGate roles={['ROLE_ADMIN', 'ROLE_SUPPORT']}>  — shows for admin or support
 *   <RoleGate roles={['ROLE_ADMIN']} fallback={<p>No access</p>}>
 */
export const RoleGate = ({ roles = [], children, fallback = null }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) return fallback;

  const permitted = hasRole(user, ...roles);

  return permitted ? children : fallback;
};

export default RoleGate;
