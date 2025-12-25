// src/components/common/RoleBased.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
interface RoleBasedProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

export const RoleBased: React.FC<RoleBasedProps> = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!allowedRoles.includes(user.role_user)) {
    // Для студентов показываем сообщение или редирект
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};