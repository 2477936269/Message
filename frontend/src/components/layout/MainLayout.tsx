import { message } from '../../utils/message';
import React, { useState } from 'react';
import { Layout, Menu, theme, Dropdown, Avatar, Space } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getMenuItems, AppRoute } from '../../routes';
import BreadcrumbNav from './BreadcrumbNav';
import { layoutConfig, getUserMenuItems, getUserDisplayName } from '../../config/layoutConfig';
import ChangePasswordModal from '../generic/ChangePasswordModal';

// 导入SVG图标
import LogoSvg from '../../assets/Logo.svg';
import './MainLayout.css';

const { Header, Sider, Content, Footer } = Layout;

// 定义更明确的菜单项类型
type MenuItem = {
  key: React.Key;
  icon?: React.ReactNode;
  label: React.ReactNode;
  children?: MenuItem[];
  onClick?: () => void;
};

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false);
  const { token } = theme.useToken();
  const location = useLocation();
  const navigate = useNavigate();

  // 添加退出登录处理函数
  const handleLogout = () => {
    // 清除所有存储的认证信息
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');

    // 跳转到登录页
    navigate('/login', { replace: true });
    message.success(layoutConfig.messages.logoutSuccess);
  };

  // 添加导航处理函数
  const _handleNavigation = (path: string) => {
    if (path) {
      navigate(path);
    }
  };

  // 显示更改密码弹窗
  const showChangePasswordModal = () => {
    setChangePasswordModalVisible(true);
  };

  // 隐藏更改密码弹窗
  const hideChangePasswordModal = () => {
    setChangePasswordModalVisible(false);
  };

  // 使用配置创建用户菜单
  const userMenuItems = getUserMenuItems(navigate, handleLogout, showChangePasswordModal);

  // 获取当前选中的菜单项
  const getSelectedKey = () => {
    const path = location.pathname;
    const pathParts = path.slice(1).split('/');

    if (pathParts.length === 1) {
      return [pathParts[0]];
    }

    if (pathParts.length > 1) {
      const possibleKey = `${pathParts[0]}.${pathParts[1]}`;
      return [possibleKey];
    }

    return [layoutConfig.defaults.selectedMenuKey];
  };

  // 将菜单项转换为Ant Design Menu组件需要的items格式
  const convertToMenuItems = (
    menuItems: AppRoute[],
    parentPath: string = ''
  ): MenuItem[] => {
    return menuItems.map((item) => {
      const currentPath = parentPath ? `${parentPath}/${item.path}` : item.path;
      const key = String(item.key);

      if (item.children && item.children.length > 0) {
        return {
          key,
          icon: item.icon,
          label: item.label,
          children: convertToMenuItems(item.children, item.path),
        };
      }

      return {
        key,
        icon: item.icon,
        label: item.label,
        onClick: () => navigate(`/${currentPath}`),
      };
    });
  };

  const menuItems = getMenuItems();
  const items = convertToMenuItems(menuItems);

  const getAllTopLevelMenuKeys = () => {
    return menuItems.map((item) => String(item.key));
  };

  // 合并样式
  const getSiderLogoStyle = () => {
    return {
      ...layoutConfig.styles.siderLogo,
      ...(collapsed ? layoutConfig.styles.siderLogoCollapsed : {}),
      borderBottom: '1px solid rgb(60, 60, 60)',
      color: token.colorPrimary,
    };
  };

  // Style for the logo SVG to make it white
  const logoStyle = {
    height: collapsed ? 32 : 28,
    marginRight: collapsed ? 0 : 12,
    transition: 'all 0.2s',
    filter: 'brightness(0) invert(1)', // This makes the SVG white
  };

  return (
    <>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
          <div style={getSiderLogoStyle()}>
            <img
              src={LogoSvg}
              alt={layoutConfig.system.logoAlt}
              style={logoStyle}
            />
            {!collapsed && (
              <span style={layoutConfig.styles.systemTitle}>
                {layoutConfig.system.name}
              </span>
            )}
          </div>

          <Menu
            theme="dark"
            mode="inline"
            className="custom-menu"
            defaultSelectedKeys={[layoutConfig.defaults.selectedMenuKey]}
            selectedKeys={getSelectedKey()}
            defaultOpenKeys={collapsed ? [] : getAllTopLevelMenuKeys()}
            items={items}
          />
        </Sider>

        <Layout>
          <Header
            style={{
              padding: 0,
              background: token.colorBgContainer,
              borderBottom: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '64px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <div
                  onClick={() => setCollapsed(!collapsed)}
                  style={{ padding: '0 24px', cursor: 'pointer' }}
                >
                  {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                </div>
                <BreadcrumbNav style={{ margin: 0 }} />
              </div>
              <Dropdown
                menu={{
                  items: userMenuItems,
                  className: 'user-dropdown-menu'
                }}
                placement="bottomRight"
                arrow
                trigger={['click']}
              >
                <Space
                  className="user-info-button"
                  style={{
                    padding: '0 24px',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <Avatar
                    size="small"
                    icon={<UserOutlined />}
                    style={{ backgroundColor: token.colorPrimary }}
                  />
                  <span style={{ color: token.colorText }}>{getUserDisplayName()}</span>
                </Space>
              </Dropdown>
            </div>
          </Header>

          <Content style={{ margin: '16px' }}>
            <Outlet />
          </Content>

          <Footer style={{ textAlign: 'center' }}>
            {layoutConfig.footer.copyright} ©{new Date().getFullYear()}{' '}
            {layoutConfig.footer.company}
          </Footer>
        </Layout>
      </Layout>

      {/* 更改密码弹窗 */}
      <ChangePasswordModal
        visible={changePasswordModalVisible}
        onCancel={hideChangePasswordModal}
        onSuccess={() => {
          message.success('密码更改成功！');
        }}
      />
    </>
  );
};

export default MainLayout;
