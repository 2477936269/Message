import React, { lazy, Suspense } from 'react'; // 导入React和懒加载
import { Navigate } from 'react-router-dom'; // 导入路由导航组件
import PrivateRoute from './components/auth/PrivateRoute'; // 导入路由守卫组件
import {
  DashboardOutlined,
  UserOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  MessageOutlined,
  NotificationOutlined,
  ApiOutlined,
  ToolOutlined,
  ExperimentOutlined,
  WalletOutlined,
} from '@ant-design/icons'; // 导入图标

// 导入组件
import MainLayout from './components/layout/MainLayout'; // 导入主布局组件

// 懒加载组件 - 优化Bundle大小
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard')); // 导入仪表盘组件
const UserList = lazy(() => import('./pages/user-list')); // 导入用户管理组件

// 消息分发系统页面 - 懒加载
const MessageList = lazy(() => import('./pages/message-list/index'));
const RuleManagement = lazy(() => import('./pages/rule-management/index'));
const ChannelManagement = lazy(() => import('./pages/channel-management/index'));
const ChannelCostManagement = lazy(() => import('./pages/channel-cost-management/index'));
const TestCenter = lazy(() => import('./pages/test-center/index'));

// import ChannelConfigManagement from "./pages/channel-config/index";
const TemplateManagement = lazy(() => import('./pages/template-management/index'));

const MessageLogs = lazy(() => import('./pages/message-logs/index'));
const MessageQueue = lazy(() => import('./pages/message-queue/index'));

// 登录和注册页面 - 保持同步加载以确保快速访问
import Login from './pages/login/login'; // 登录页
import Register from './pages/login/register'; // 注册页
const RouteDebug = lazy(() => import('./pages/debug/RouteDebug')); // 导入调试页面

// 加载组件
const LoadingComponent: React.FC = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '200px',
    background: '#f5f5f5'
  }}>
    <div>加载中...</div>
  </div>
);

// 包装懒加载组件的函数
const withSuspense = (Component: React.ComponentType<any>) => (
  <Suspense fallback={<LoadingComponent />}>
    <Component />
  </Suspense>
);

// 修改isAuthenticated函数，添加更多详细日志
const isAuthenticated = (): boolean => {
  const localStorageToken = localStorage.getItem('token');
  const sessionStorageToken = sessionStorage.getItem('token');

  console.log('🔑 isAuthenticated() 被调用:', {
    路径: window.location.pathname,
    localStorage存在: !!localStorageToken,
    sessionStorage存在: !!sessionStorageToken,
  });

  const result = !!(localStorageToken || sessionStorageToken);
  console.log(`🔐 认证结果: ${result ? '已认证' : '未认证'}`);

  return result;
};

// 暴露测试函数到全局，便于在控制台调试
(window as any).testAuth = isAuthenticated;
(window as any).routesDebug = () => {
  console.log('📊 当前路由配置:', routes);
  console.log('🌐 当前URL:', window.location.href);
  console.log('🔐 当前认证状态:', isAuthenticated());
};

// 简化getRouteObjects函数，避免无限循环
export const getRouteObjects = (): any[] => {
  console.log('📋 获取路由配置');
  return routes;
};

// 自定义路由对象类型
interface RouteObjectType {
  path?: string;
  element?: React.ReactNode;
  index?: boolean;
  children?: RouteObjectType[];
  caseSensitive?: boolean;
}

/**
 * 路由配置类型
 */
export interface AppRoute extends RouteObjectType {
  key?: string; // 路由的唯一标识
  label?: string; // 菜单显示名称
  icon?: React.ReactNode; // 菜单图标
  hideInMenu?: boolean; // 是否在菜单中隐藏
  children?: AppRoute[]; // 子路由
}

/**
 * 应用路由配置
 */
export const routes: AppRoute[] = [
  // 登录页（独立路由，不在MainLayout内）
  {
    path: '/login',
    element: <Login />,
    key: 'login',
    hideInMenu: true,
  },
  // 注册页（独立路由，不在MainLayout内）
  {
    path: '/register',
    element: <Register />,
    key: 'register',
    hideInMenu: true,
  },
  {
    path: '/debug',
    element: withSuspense(RouteDebug),
    key: 'debug',
    hideInMenu: true,
  },
  {
    path: '/',
    element: <PrivateRoute><MainLayout /></PrivateRoute>,
    key: 'root',
    children: [
      // 仪表板
      {
        path: 'dashboard',
        element: withSuspense(Dashboard),
        key: 'dashboard',
        label: '仪表盘',
        icon: <DashboardOutlined />,
      },

      // 消息分发系统
      {
        path: 'message',
        key: 'message',
        label: '消息分发系统',
        icon: <MessageOutlined />,
        children: [
          {
            path: 'list',
            key: 'message.list',
            label: '消息列表',
            element: withSuspense(MessageList),
            icon: <NotificationOutlined />,
          },
          {
            path: 'rules',
            key: 'message.rules',
            label: '规则管理',
            element: withSuspense(RuleManagement),
            icon: <ToolOutlined />,
          },
          {
            path: 'channels',
            key: 'message.channels',
            label: '通道管理',
            element: withSuspense(ChannelManagement),
            icon: <ApiOutlined />,
          },
          {
            path: 'channel-cost',
            key: 'message.channel-cost',
            label: '通道费用管理',
            element: withSuspense(ChannelCostManagement),
            icon: <WalletOutlined />,
          },
          // {
          //   path: "configs",
          //   key: "message.configs",
          //   label: "配置管理",
          //   element: <ChannelConfigManagement />,
          //   icon: <SettingOutlined />,
          // },
          {
            path: 'templates',
            key: 'message.templates',
            label: '模板管理',
            element: withSuspense(TemplateManagement),
            icon: <FileTextOutlined />,
          },


          {
            path: 'logs',
            key: 'message.logs',
            label: '消息日志',
            element: withSuspense(MessageLogs),
            icon: <ClockCircleOutlined />,
          },
          {
            path: 'queue',
            key: 'message.queue',
            label: '消息队列',
            element: withSuspense(MessageQueue),
            icon: <ClockCircleOutlined />,
          },
          {
            path: 'test-center',
            key: 'message.test-center',
            label: '测试中心',
            element: withSuspense(TestCenter),
            icon: <ExperimentOutlined />,
          },

        ],
      },

      // 管理员
      {
        path: 'user',
        key: 'user',
        label: '管理员',
        element: withSuspense(UserList),
        icon: <UserOutlined />,
      },



      // 操作日志
      {
        path: 'logs',
        key: 'logs',
        label: '操作日志',
        element: <div>操作日志页面开发中...</div>,
        icon: <ClockCircleOutlined />,
      },

      // 默认路由（根路径重定向到仪表盘）
      {
        path: '',
        key: 'home',
        element: <Navigate to="/dashboard" replace={false} />,
        hideInMenu: true,
      },

      // 404路由（未匹配的路径重定向到仪表盘）
      {
        path: '*',
        element: <Navigate to="/dashboard" replace={false} />,
        key: '404',
        hideInMenu: true,
      },
    ],
  },
];

/**
 * 将路由配置转换为React Router所需的路由对象
 * 确保这个函数被正确导出
 */

/**
 * 获取菜单项配置
 * 从路由配置中筛选出需要在菜单中显示的项目
 */
export const getMenuItems = () => {
  // 递归函数，用于处理嵌套路由
  const getItems = (routes: AppRoute[]): AppRoute[] => {
    return routes
      .filter((route) => !route.hideInMenu)
      .map((route) => {
        const item = { ...route };
        if (route.children) {
          item.children = getItems(route.children);
        }
        return item;
      });
  };

  // 获取根路由下的子路由作为顶级菜单项
  const rootRoute = routes.find((route) => route.path === '/');
  if (rootRoute && rootRoute.children) {
    return getItems(rootRoute.children);
  }
  return [];
};

export default routes;
