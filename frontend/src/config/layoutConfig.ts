// 定义layout的配置
// 定义layout的配置
import {
  UserOutlined,
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import React from 'react';

// 菜单项类型
export interface UserMenuItem {
  key: string;
  icon?: React.ReactNode | string;
  label: string;
  path?: string;
  type?: 'divider';
}

const createIcon = (IconComponent: any) => React.createElement(IconComponent);

export const layoutConfig = {
  // 系统信息
  system: {
    name: '消息管理系统',
    shortName: '消息管理', // 较短的名称
    logo: '/src/assets/Logo.svg', // Logo路径，如需使用
    logoAlt: '秋果消息管理系统LOGO'
  },

  // 页脚信息
  footer: {
    copyright: '消息管理系统',
    company: 'idTree微服务平台',
  },

  // 用户菜单
  userMenu: {
    items: [
      {
        key: 'profile',
        icon: createIcon(UserOutlined),
        label: '个人信息',
        path: '/account/profile',
      },
      {
        key: 'changePassword',
        icon: createIcon(SettingOutlined),
        label: '更改密码',
        path: '/change-password',
      },
      {
        type: 'divider',
        key: 'divider',
        label: '',
      },
      {
        key: 'logout',
        icon: createIcon(LogoutOutlined),
        label: '退出登录',
        path: '/login',
      },
    ],
  },

  // 消息提示
  messages: {
    logoutSuccess: '退出登录成功',
  },

  // 默认值
  defaults: {
    selectedMenuKey: 'dashboard',
  },

  // 样式配置
  styles: {
    siderLogo: {
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: '0 16px',
      overflow: 'hidden',
    },
    siderLogoCollapsed: {
      justifyContent: 'center',
      padding: 0,
    },
    systemTitle: {
      fontSize: '16px',           // 增大字体
      fontWeight: '400',
      color: '#fff',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      transition: 'opacity 0.3s',
      maxWidth: '200px'           // 增大最大宽度以适应更长的标题
    }
  }
};

// 获取当前用户信息
const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  } catch (error) {
    console.error('获取当前用户信息失败:', error);
    return null;
  }
};

// 辅助函数：获取图标组件
export const getUserMenuItems = (navigate: (path: string) => void, handleLogout: () => void, showChangePasswordModal?: () => void) => {
  // 获取当前用户信息（用于调试）
  const currentUser = getCurrentUser();
  console.log('当前用户信息:', currentUser);

  return layoutConfig.userMenu.items.map(item => {
    if (item.type === 'divider') {
      return { type: 'divider' as const };
    }

    // 特殊处理退出登录按钮
    if (item.key === 'logout') {
      return {
        key: item.key,
        icon: item.icon,
        label: item.label,
        onClick: handleLogout,
      };
    }

    // 特殊处理更改密码按钮 - 显示弹窗而不是跳转
    if (item.key === 'changePassword') {
      return {
        key: item.key,
        icon: item.icon,
        label: item.label,
        onClick: () => {
          showChangePasswordModal?.();
        },
      };
    }

    // 处理个人信息按钮
    if (item.key === 'profile') {
      return {
        key: item.key,
        icon: item.icon,
        label: item.label,
        onClick: () => {
          if (item.path) {
            navigate(item.path);
          }
        },
      };
    }

    return {
      key: item.key,
      icon: item.icon,
      label: item.label,
      onClick: () => navigate(item.path || '/'),
    };
  });
};

// 获取用户显示名称
export const getUserDisplayName = () => {
  const currentUser = getCurrentUser();
  return currentUser?.username || '用户';
};

export default layoutConfig;