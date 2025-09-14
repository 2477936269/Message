/**
 * 权限守卫组件
 * 基于权限控制UI元素的显示隐藏
 */
import React from 'react';
import { useAuth } from '../context/AuthContext';

interface PermissionGuardProps {
  permission?: string | string[];  // 需要的权限代码
  role?: string | string[];        // 需要的角色代码
  anyPermission?: boolean;         // true = 任意权限满足即可，false = 必须所有权限都满足
  anyRole?: boolean;               // true = 任意角色满足即可，false = 必须所有角色都满足
  children: React.ReactNode;       // 子组件
  fallback?: React.ReactNode;      // 无权限时显示的内容
}

/**
 * 权限守卫组件
 */
const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  role,
  anyPermission = true,
  anyRole = true,
  children,
  fallback = null
}) => {
  const {
    hasPermission,
    hasRole,
    hasAnyPermission,
    hasAllPermissions,
    permissionLoaded
  } = useAuth();

  // 权限尚未加载完成，不渲染任何内容
  if (!permissionLoaded) {
    return null;
  }

  // 检查权限
  let hasRequiredPermission = true;
  if (permission) {
    const permissionArray = Array.isArray(permission) ? permission : [permission];
    hasRequiredPermission = anyPermission
      ? hasAnyPermission(permissionArray)
      : hasAllPermissions(permissionArray);
  }

  // 检查角色
  let hasRequiredRole = true;
  if (role) {
    const roleArray = Array.isArray(role) ? role : [role];
    hasRequiredRole = anyRole
      ? roleArray.some(r => hasRole(r))
      : roleArray.every(r => hasRole(r));
  }

  // 同时满足权限和角色条件
  const hasAccess = hasRequiredPermission && hasRequiredRole;

  // 根据权限返回相应内容
  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

export default PermissionGuard;