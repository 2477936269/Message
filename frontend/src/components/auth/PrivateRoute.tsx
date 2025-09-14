import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface PrivateRouteProps {
  children: React.ReactNode;
}

/**
 * 私有路由守卫组件
 * 检查用户是否已认证，未认证则重定向到登录页
 */
const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const location = useLocation();

  // 检查认证状态
  const isAuthenticated = (): boolean => {
    const localStorageToken = localStorage.getItem('token');
    const sessionStorageToken = sessionStorage.getItem('token');

    console.log('🔑 PrivateRoute认证检查:', {
      当前路径: location.pathname,
      localStorage存在: !!localStorageToken,
      sessionStorage存在: !!sessionStorageToken,
    });

    return !!(localStorageToken || sessionStorageToken);
  };

  if (!isAuthenticated()) {
    console.log('🚫 用户未认证，重定向到登录页');
    // 保存当前路径，登录后可以跳转回来
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  console.log('✅ 用户已认证，允许访问:', location.pathname);
  return <>{children}</>;
};

export default PrivateRoute;


