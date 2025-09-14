import React from 'react';
import { Card, Button, Space, Typography, Divider } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';

const { Title, Text } = Typography;

const RouteDebug: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const testNavigation = (path: string) => {
    console.log(`🔍 测试导航到: ${path}`);
    navigate(path);
  };

  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const sessionToken = sessionStorage.getItem('token');
    console.log('🔐 认证状态检查:', {
      localStorage: !!token,
      sessionStorage: !!sessionToken,
      currentPath: location.pathname
    });
    alert(`认证状态:\nlocalStorage: ${!!token}\nsessionStorage: ${!!sessionToken}\n当前路径: ${location.pathname}`);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={3}>路由调试页面</Title>
        <Text>当前路径: {location.pathname}</Text>

        <Divider />

        <Space direction="vertical" size="middle">
          <div>
            <Title level={4}>认证测试</Title>
            <Button onClick={checkAuth}>检查认证状态</Button>
          </div>

          <div>
            <Title level={4}>路由跳转测试</Title>
            <Space>
              <Button onClick={() => testNavigation('/dashboard')}>跳转到 Dashboard</Button>
              <Button onClick={() => testNavigation('/user')}>跳转到用户管理</Button>
              <Button onClick={() => testNavigation('/login')}>跳转到登录页</Button>
            </Space>
          </div>

          <div>
            <Title level={4}>Token 操作</Title>
            <Space>
              <Button onClick={() => {
                localStorage.setItem('token', 'test-token-' + Date.now());
                console.log('✅ 设置测试token');
              }}>设置测试Token</Button>
              <Button onClick={() => {
                localStorage.removeItem('token');
                sessionStorage.removeItem('token');
                console.log('🗑️ 清除所有token');
              }}>清除Token</Button>
            </Space>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default RouteDebug;
