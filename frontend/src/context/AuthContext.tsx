/**
 * 权限上下文
 * 提供全局权限状态管理
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUserPermissions, Permission } from '../service/permissionService';
import { getCurrentUserRoles } from '../service/roleService';

// 上下文类型定义
interface AuthContextType {
  permissions: Permission[];
  roles: any[];
  permissionLoaded: boolean;
  hasPermission: (permissionCode: string) => boolean;
  hasRole: (roleCode: string) => boolean;
  hasAnyPermission: (permissionCodes: string[]) => boolean;
  hasAllPermissions: (permissionCodes: string[]) => boolean;
  refreshPermissions: () => Promise<void>;
}

// 创建上下文
const AuthContext = createContext<AuthContextType>({
  permissions: [],
  roles: [],
  permissionLoaded: false,
  hasPermission: () => false,
  hasRole: () => false,
  hasAnyPermission: () => false,
  hasAllPermissions: () => false,
  refreshPermissions: async () => {}
});

// 上下文提供者组件
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [permissionLoaded, setPermissionLoaded] = useState(false);

  // 加载权限数据
  // 加载权限数据
  const loadPermissions = async () => {
    try {
      // 检查是否已登录
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        setPermissionLoaded(true);
        return;
      }

      // 并行加载权限和角色
      const [permissionsResponse, rolesResponse] = await Promise.all([
        getCurrentUserPermissions(),
        getCurrentUserRoles()
      ]);

      // 从响应中提取数据
      const permissionsData = (permissionsResponse as any)?.data?.data || (permissionsResponse as any)?.data || [];
      const rolesData = (rolesResponse as any)?.data?.data || (rolesResponse as any)?.data || [];

      setPermissions(permissionsData);
      setRoles(rolesData);
      console.log('已加载用户权限:', Array.isArray(permissionsData) ? permissionsData.length : 0);
      console.log('已加载用户角色:', Array.isArray(rolesData) ? rolesData.length : 0);
    } catch (error) {
      console.error('加载权限失败:', error);
    } finally {
      setPermissionLoaded(true);
    }
  };

  // 首次渲染时加载权限
  useEffect(() => {
    loadPermissions();
  }, []);

  // 检查是否拥有指定权限
  const hasPermission = (permissionCode: string): boolean => {
    return permissions.some(p => p.code === permissionCode);
  };

  // 检查是否拥有指定角色
  const hasRole = (roleCode: string): boolean => {
    return roles.some(r => r.code === roleCode);
  };

  // 检查是否拥有任意一个权限
  const hasAnyPermission = (permissionCodes: string[]): boolean => {
    return permissionCodes.some(code => hasPermission(code));
  };

  // 检查是否拥有所有权限
  const hasAllPermissions = (permissionCodes: string[]): boolean => {
    return permissionCodes.every(code => hasPermission(code));
  };

  // 提供上下文值
  const contextValue: AuthContextType = {
    permissions,
    roles,
    permissionLoaded,
    hasPermission,
    hasRole,
    hasAnyPermission,
    hasAllPermissions,
    refreshPermissions: loadPermissions
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 自定义Hook以便于使用权限上下文
export const useAuth = () => useContext(AuthContext);