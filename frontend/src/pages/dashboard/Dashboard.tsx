import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Row, Col, Table, Tag, Spin, Alert, Progress } from 'antd';
import GenericStatisticCards from '../../components/generic/GenericStatisticCards';
import {
  UserOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  ApiOutlined,
  WalletOutlined,
  RiseOutlined,
  FallOutlined,
} from '@ant-design/icons';
import StatisticsService, { DashboardStats } from '../../service/statisticsService';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 组件级别的权限验证
  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      console.log('🔐 Dashboard: 未检测到token，重定向到登录页');
      navigate('/login');
    } else {
      console.log('🔐 Dashboard: 检测到token，允许访问');
    }
  }, [navigate]);

  // 加载仪表盘数据
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const dashboardStats = await StatisticsService.getDashboardStats();
        setStats(dashboardStats);
      } catch (err: any) {
        setError('加载仪表盘数据失败: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // 最近登录用户表格列配置
  const recentLoginColumns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '非活跃'}
        </Tag>
      ),
    },
    {
      title: '最后登录',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
  ];

  // 模拟最近登录用户数据
  const mockRecentLogins = [
    { id: '1', username: 'admin', name: '管理员', email: 'admin@example.com', status: 'active', lastLoginAt: new Date().toISOString() },
    { id: '2', username: 'user1', name: '用户1', email: 'user1@example.com', status: 'active', lastLoginAt: new Date(Date.now() - 3600000).toISOString() },
    { id: '3', username: 'user2', name: '用户2', email: 'user2@example.com', status: 'active', lastLoginAt: new Date(Date.now() - 7200000).toISOString() },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>加载仪表盘数据中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="加载失败"
        description={error}
        type="error"
        showIcon
        style={{ margin: '20px' }}
      />
    );
  }

  return (
    <div className="dashboard-container">
      <Row gutter={[16, 16]}>
        {/* 核心指标统计卡片 - 最重要的4个指标 */}
        <Col span={24}>
          <GenericStatisticCards
            data={[
              {
                key: 'totalMessages',
                title: '今日消息数',
                value: stats?.messageStats.todayMessages || 0,
                prefix: <MessageOutlined />,
                valueStyle: { color: '#1890ff', fontSize: '28px' }
              },
              {
                key: 'successRate',
                title: '消息成功率',
                value: stats?.messageStats.successRate || 0,
                suffix: '%',
                prefix: <CheckCircleOutlined />,
                valueStyle: { color: '#52c41a', fontSize: '28px' }
              },
              {
                key: 'totalCost',
                title: '今日费用',
                value: stats?.costStats.todayCost || 0,
                suffix: '元',
                prefix: <WalletOutlined />,
                valueStyle: { color: '#722ed1', fontSize: '28px' }
              },
              {
                key: 'activeChannels',
                title: '活跃通道',
                value: stats?.channelStats.activeChannels || 0,
                prefix: <ApiOutlined />,
                valueStyle: { color: '#faad14', fontSize: '28px' }
              },
            ]}
            columns={4}
            gutter={[16, 16]}
            bottomMargin={24}
          />
        </Col>

        {/* 趋势指标统计卡片 - 显示变化趋势 */}
        <Col span={24}>
          <GenericStatisticCards
            data={[
              {
                key: 'userGrowth',
                title: '用户增长率',
                value: stats?.userStats.userGrowthRate || 0,
                suffix: '%',
                prefix: stats?.userStats.userGrowthRate && stats.userStats.userGrowthRate > 0 ? <RiseOutlined /> : <FallOutlined />,
                valueStyle: {
                  color: stats?.userStats.userGrowthRate && stats.userStats.userGrowthRate > 0 ? '#52c41a' : '#ff4d4f',
                  fontSize: '24px'
                }
              },
              {
                key: 'costTrend',
                title: '费用趋势',
                value: stats?.costStats.costTrend || 0,
                suffix: '%',
                prefix: stats?.costStats.costTrend && stats.costStats.costTrend > 0 ? <RiseOutlined /> : <FallOutlined />,
                valueStyle: {
                  color: stats?.costStats.costTrend && stats.costStats.costTrend > 0 ? '#ff4d4f' : '#52c41a',
                  fontSize: '24px'
                }
              },
              {
                key: 'pendingCount',
                title: '待处理消息',
                value: stats?.messageStats.pendingCount || 0,
                prefix: <ClockCircleOutlined />,
                valueStyle: { color: '#faad14', fontSize: '24px' }
              },
              {
                key: 'failedCount',
                title: '失败消息',
                value: stats?.messageStats.failedCount || 0,
                prefix: <ExclamationCircleOutlined />,
                valueStyle: { color: '#ff4d4f', fontSize: '24px' }
              },
            ]}
            columns={4}
            gutter={[16, 16]}
            bottomMargin={24}
          />
        </Col>

        {/* 系统概览卡片 */}
        <Col span={12}>
          <Card title="系统概览" variant="borderless">
            <div style={{ padding: '16px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#52c41a', marginRight: '8px' }}></div>
                <span>总用户数：{stats?.userStats.totalUsers || 0}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1890ff', marginRight: '8px' }}></div>
                <span>总消息数：{stats?.messageStats.totalMessages || 0}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#722ed1', marginRight: '8px' }}></div>
                <span>总费用：¥{stats?.costStats.totalCost || 0}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#faad14', marginRight: '8px' }}></div>
                <span>总通道数：{stats?.channelStats.totalChannels || 0}</span>
              </div>
            </div>
          </Card>
        </Col>

        {/* 最近登录用户 */}
        <Col span={12}>
          <Card title="最近登录用户" variant="borderless">
            <Table
              columns={recentLoginColumns}
              dataSource={mockRecentLogins}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
