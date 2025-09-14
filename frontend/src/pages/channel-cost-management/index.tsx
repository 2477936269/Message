import { message } from '../../utils/message';
import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Statistic, Modal, Space, Tag, Switch, Select, Button } from 'antd';
import { WalletOutlined, AlertOutlined, DollarOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import GenericPanelList, { ListItemData } from '../../components/generic/GenericPanelList';
import GenericPanelSearch from '../../components/generic/GenericPanelSearch';
import GenericPanelTable from '../../components/generic/GenericPanelTable';
import SimpleBalanceManager from './components/SimpleBalanceManager';
import ApiService from '../../service/apiService';
import VendorBalanceService, { VendorBalance } from '../../service/vendorBalanceService';
import ChannelService from '../../service/channelService';
import { searchItems } from './config';
import { CostRecord } from '../../components/generic/CostRecordTable';

const ChannelCostManagement: React.FC = () => {
  // 状态管理
  const [vendors, setVendors] = useState<VendorBalance[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<VendorBalance | null>(null);
  const [costRecords, setCostRecords] = useState<CostRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [balanceManagerVisible, setBalanceManagerVisible] = useState(false);
  const [statistics, setStatistics] = useState({
    totalVendors: 0,
    totalBalance: 0,
    totalBudget: 0,
    totalUsage: 0,
    lowBalanceVendors: 0,
    overBudgetVendors: 0,
    averageCostPerMessage: 0
  });

  // 搜索相关状态
  const [searchParams, setSearchParams] = useState<any>({});
  const [filteredRecords, setFilteredRecords] = useState<CostRecord[]>([]);

  // 分页相关状态
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // 添加刷新控制状态
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(120000); // 默认2分钟

  // 获取通道列表（从通道管理中获取所有收费通道）
  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      console.log('🔍 开始获取通道列表...');

      // 从通道管理中获取所有收费通道
      const response = await ChannelService.getCostChannels();
      console.log('📊 通道API响应:', response);

      if (response.list && response.list.length > 0) {
        // 获取供应商余额数据
        const vendorBalanceResponse = await VendorBalanceService.getVendorBalances();
        console.log('📊 供应商余额API响应:', vendorBalanceResponse);

        // 直接使用通道数据，每个通道作为一个列表项
        const channelList = response.list
          .filter((channel: any) => channel.hasCostTag)
          .map((channel: any) => {
            // 查找对应的供应商余额记录
            const vendorBalance = vendorBalanceResponse.list.find((vb: any) => vb.channelId === channel.id);

            return {
              id: channel.id,
              vendorBalanceId: vendorBalance ? vendorBalance.id : undefined, // 修复类型：使用undefined而不是null
              vendorName: channel.name, // 使用通道名称作为显示名称
              channelId: channel.id,
              channelName: channel.name,
              channelType: channel.type,
              currentBalance: vendorBalance ? vendorBalance.currentBalance : (channel.currentBalance || 0),
              monthlyBudget: channel.monthlyBudget || 0,
              balanceAlertThreshold: channel.balanceAlertThreshold || 100,
              balanceAlertEnabled: channel.balanceAlertEnabled !== false,
              monthlyUsageCount: channel.monthlyUsageCount || 0,
              monthlyUsageAmount: channel.monthlyUsageAmount || 0,
              costPerMessage: channel.costPerMessage || 0,
              lastBalanceUpdate: vendorBalance ? vendorBalance.lastBalanceUpdate : (channel.lastBalanceUpdate || channel.updatedAt || new Date().toISOString()),
              createdAt: channel.createdAt,
              updatedAt: channel.updatedAt,
              hasCostTag: channel.hasCostTag
            };
          });

        console.log('📋 处理后的通道列表:', channelList);
        setVendors(channelList);
        calculateStatistics(channelList);
      } else {
        console.log('📋 没有找到收费通道');
        setVendors([]);
        calculateStatistics([]);
      }
    } catch (error: any) {
      console.error('❌ 获取通道列表失败:', error);
      message.error(`获取通道列表失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  // 获取费用记录
  const fetchCostRecords = useCallback(async (vendorId?: string, searchParams?: any) => {
    setRecordsLoading(true);
    try {
      console.log('🔍 开始获取费用记录...', { vendorId, searchParams });

      // 构建查询参数
      const queryParams = new URLSearchParams();

      if (vendorId) {
        queryParams.append('channelId', vendorId);
      }

      // 添加搜索参数
      if (searchParams) {
        if (searchParams.messageId) {
          queryParams.append('messageId', searchParams.messageId);
        }
        if (searchParams.channelName) {
          queryParams.append('channelName', searchParams.channelName);
        }
        if (searchParams.vendor) {
          queryParams.append('vendor', searchParams.vendor);
        }
        if (searchParams.operationType) {
          queryParams.append('operationType', searchParams.operationType);
        }
        if (searchParams.dateRange && searchParams.dateRange.length === 2) {
          queryParams.append('startDate', searchParams.dateRange[0]);
          queryParams.append('endDate', searchParams.dateRange[1]);
        }
      }

      const url = `/api/channel-cost-records/query?${queryParams.toString()}`;
      console.log('🌐 请求URL:', url);

      const response = await ApiService.get(url);
      console.log('📊 费用记录API响应:', response);

      if (response && response.code === 200) {
        const records = response.data.list || [];
        console.log('📋 费用记录列表:', records);

        // 处理记录数据
        const processedRecords = records.map((record: any) => ({
          id: record.id,
          messageId: record.messageId,
          channelId: record.channelId,
          channelName: record.channelName,
          vendor: record.vendor,
          operationType: record.operationType,
          amount: record.amount,
          balanceBefore: typeof record.balanceBefore === 'string' ? parseFloat(record.balanceBefore) || 0 : (record.balanceBefore || 0),
          balanceAfter: typeof record.balanceAfter === 'string' ? parseFloat(record.balanceAfter) || 0 : (record.balanceAfter || 0),
          vendorBalanceBefore: typeof record.vendorBalanceBefore === 'string' ? parseFloat(record.vendorBalanceBefore) || 0 : (record.vendorBalanceBefore || 0),
          vendorBalanceAfter: typeof record.vendorBalanceAfter === 'string' ? parseFloat(record.vendorBalanceAfter) || 0 : (record.vendorBalanceAfter || 0),
          description: record.description,
          createdAt: record.createdAt,
          operatorId: record.operatorId,
          operatorName: record.operatorName
        }));

        setCostRecords(processedRecords);
        setFilteredRecords(processedRecords);
      } else {
        console.log('📋 没有找到费用记录');
        setCostRecords([]);
        setFilteredRecords([]);
      }
    } catch (error: any) {
      console.error('❌ 获取费用记录失败:', error);
      message.error(`获取费用记录失败: ${error.message || '未知错误'}`);
      setCostRecords([]);
      setFilteredRecords([]);
    } finally {
      setRecordsLoading(false);
    }
  }, []);

  // 计算统计数据
  const calculateStatistics = (channelList: VendorBalance[]) => {
    const stats = {
      totalVendors: channelList.length,
      totalBalance: channelList.reduce((sum, channel) => sum + (channel.currentBalance || 0), 0),
      totalBudget: channelList.reduce((sum, channel) => sum + (channel.monthlyBudget || 0), 0),
      totalUsage: channelList.reduce((sum, channel) => sum + (channel.monthlyUsageAmount || 0), 0),
      lowBalanceVendors: channelList.filter(channel =>
        (channel.currentBalance || 0) < (channel.balanceAlertThreshold || 100)
      ).length,
      overBudgetVendors: channelList.filter(channel =>
        (channel.monthlyUsageAmount || 0) > (channel.monthlyBudget || 0)
      ).length,
      averageCostPerMessage: channelList.length > 0
        ? channelList.reduce((sum, channel) => sum + (channel.costPerMessage || 0), 0) / channelList.length
        : 0
    };
    setStatistics(stats);
  };

  // 初始化加载
  useEffect(() => {
    fetchVendors();
    fetchCostRecords(undefined, searchParams);
  }, [fetchVendors, searchParams]);

  // 监听通道数据变化，自动刷新
  useEffect(() => {
    const handleChannelDataChange = () => {
      console.log('🔄 检测到通道数据变化，自动刷新费用管理页面');
      fetchVendors();
      if (selectedVendor) {
        fetchCostRecords(selectedVendor.id, searchParams);
      }
    };

    // 监听自定义事件
    window.addEventListener('channel-data-changed', handleChannelDataChange);

    // 定期刷新数据（可配置间隔）
    let interval: NodeJS.Timeout | null = null;
    if (autoRefresh) {
      interval = setInterval(() => {
        console.log('🔄 定期刷新通道费用管理数据');
        fetchVendors();
      }, refreshInterval);
    }

    return () => {
      window.removeEventListener('channel-data-changed', handleChannelDataChange);
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [fetchVendors, selectedVendor, searchParams, autoRefresh, refreshInterval]);

  // 当costRecords更新时，同步更新filteredRecords
  useEffect(() => {
    if (costRecords.length > 0 && Object.keys(searchParams).length === 0) {
      setFilteredRecords(costRecords);
    }
  }, [costRecords, searchParams]);

  // 处理分页变化
  const handlePaginationChange = (newPagination: any) => {
    console.log('📄 分页变化:', newPagination);
    setPagination(newPagination);
  };

  // 处理通道选择
  const handleVendorSelect = (item: ListItemData) => {
    const channel = vendors.find(v => v.id === item.id);
    if (channel) {
      if (selectedVendor && selectedVendor.id === channel.id) {
        // 如果点击的是当前选中的通道，则取消选择
        setSelectedVendor(null);
        fetchCostRecords(undefined, searchParams); // 不传参数，获取全部通道的费用记录
      } else {
        // 选中新的通道
        setSelectedVendor(channel);
        fetchCostRecords(channel.id, searchParams);
      }
    }
  };

  // 处理充值按钮点击
  const handleRechargeClick = () => {
    if (!selectedVendor) {
      message.warning('请先选择一个通道');
      return;
    }
    setBalanceManagerVisible(true);
  };

  // 处理费用记录查看
  const handleCostRecordView = (record: any) => {
    console.log('查看费用记录:', record);

    // 显示消息内容详情
    Modal.info({
      title: '消息详情',
      width: 600,
      content: (
        <div style={{ maxHeight: '400px', overflow: 'auto' }}>
          <div style={{ marginBottom: '16px' }}>
            <strong>消息ID:</strong> {record.messageId || '无'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>通道名称:</strong> {record.channelName || '未知'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>供应商:</strong> {record.vendor || '未知'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>消息类型:</strong> {record.messageType || '未知'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>操作类型:</strong> {record.operationType || '未知'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>金额:</strong> ¥{record.amount || '0.0000'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>说明:</strong> {record.description || '无'}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>操作时间:</strong> {record.createdAt ? new Date(record.createdAt).toLocaleString() : '未知'}
          </div>
          {record.messageContent && (
            <div style={{ marginBottom: '16px' }}>
              <strong>消息内容:</strong>
              <div style={{
                marginTop: '8px',
                padding: '8px',
                background: '#f5f5f5',
                borderRadius: '4px',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {record.messageContent}
              </div>
            </div>
          )}
        </div>
      ),
      onOk() {
        console.log('关闭消息详情');
      },
    });
  };

  // 处理余额更新
  const handleBalanceUpdate = async () => {
    // 重新获取通道列表以更新余额信息
    await fetchVendors();

    // 如果当前有选中的通道，更新其余额信息
    if (selectedVendor) {
      // 重新获取最新的通道数据
      const updatedVendors = await ChannelService.getCostChannels();
      if (updatedVendors.list && updatedVendors.list.length > 0) {
        const updatedChannel = updatedVendors.list.find((channel: any) => channel.id === selectedVendor.id);
        if (updatedChannel) {
          setSelectedVendor({
            ...selectedVendor,
            currentBalance: (updatedChannel as any).currentBalance || 0,
            monthlyUsageAmount: (updatedChannel as any).monthlyUsageAmount || 0,
            updatedAt: updatedChannel.updatedAt
          });
        }
      }
      fetchCostRecords(selectedVendor.id, searchParams);
    }
  };

  // 处理搜索
  const handleSearch = (values: any) => {
    console.log('🔍 搜索参数:', values);
    setSearchParams(values);

    // 调用后端API进行搜索
    fetchCostRecords(selectedVendor?.id, values);
  };

  // 转换通道数据为列表项数据
  const convertToListItemData = (channel: VendorBalance): ListItemData => {
    const getBalanceStatus = () => {
      if (channel.currentBalance < channel.balanceAlertThreshold) {
        return <Tag color="red">余额不足</Tag>;
      }
      if (channel.monthlyUsageAmount > channel.monthlyBudget) {
        return <Tag color="orange">超预算</Tag>;
      }
      return <Tag color="green">正常</Tag>;
    };

    // 显示通道类型标签
    const getChannelTypeTag = () => {
      const typeMap = {
        email: { text: '邮件', color: 'blue' },
        sms: { text: '短信', color: 'green' },
        wechat: { text: '微信', color: 'green' },
        dingtalk: { text: '钉钉', color: 'blue' },
        webhook: { text: 'Webhook', color: 'purple' }
      };
      const config = typeMap[channel.channelType as keyof typeof typeMap] || { text: channel.channelType, color: 'default' };
      return <Tag color={config.color}>{config.text}</Tag>;
    };

    return {
      id: channel.id,
      leftContent: channel.vendorName,
      rightContent: (
        <Space direction="vertical" size="small" style={{ alignItems: 'flex-end' }}>
          <Space size="small">
            {getChannelTypeTag()}
            {getBalanceStatus()}
          </Space>
          <div style={{
            fontSize: '12px',
            color: '#1890ff',
            fontFamily: 'monospace',
            textAlign: 'right',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{channel.currentBalance.toFixed(4)}
            </span>
          </div>
        </Space>
      ),
      vendor: channel
    };
  };

  // 菜单项配置
  const menuItems = [
    { key: 'balance', label: '余额管理' }
  ];

  // 处理菜单点击
  const handleMenuClick = (item: ListItemData, action: string) => {
    switch (action) {
      case 'balance':
        handleVendorSelect(item);
        setBalanceManagerVisible(true);
        break;
    }
  };

  const listData = vendors.map(convertToListItemData);

  // 表格按钮配置
  const tableButtons = [
    {
      key: 'refresh',
      icon: <ReloadOutlined />,
      onClick: () => fetchCostRecords(selectedVendor?.id, searchParams),
      text: '刷新',
    },
    {
      key: 'recharge',
      icon: <PlusOutlined />,
      onClick: handleRechargeClick,
      text: '充值',
    },
  ];

  // 表格列定义
  const columns = [
    {
      title: '消息ID',
      dataIndex: 'messageId',
      key: 'messageId',
      width: 90,
      render: (messageId: string) => messageId || '-'
    },
    {
      title: '收支类型',
      dataIndex: 'operationType',
      key: 'operationType',
      width: 80,
      render: (type: string) => {
        const typeMap = {
          'deposit': { text: '充值', color: 'green' },
          'withdraw': { text: '扣费', color: 'red' },
          'usage': { text: '使用', color: 'blue' },
          'refund': { text: '退款', color: 'cyan' }
        };
        const config = typeMap[type as keyof typeof typeMap] || { text: type || '未知', color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
      width: 140,
      ellipsis: true,
      render: (description: string) => description || '-'
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      align: 'left' as const,
      render: (amount: string | number, record: any) => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) || 0 : (amount || 0);
        const operationType = record.operationType;
        let prefix = '';
        let color = '#52c41a';

        switch (operationType) {
          case 'deposit':
          case 'refund':
            prefix = '+';
            color = '#52c41a';
            break;
          case 'withdraw':
          case 'usage':
            prefix = '-';
            color = '#ff4d4f';
            break;
          default:
            prefix = numAmount >= 0 ? '+' : '';
            color = numAmount >= 0 ? '#52c41a' : '#ff4d4f';
        }

        const formattedAmount = numAmount.toLocaleString('zh-CN', {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3
        });

        return (
          <div style={{ textAlign: 'left' }}>
            <span style={{
              color,
              fontFamily: 'monospace',
              textAlign: 'right',
              display: 'inline-block',
              minWidth: '120px',
              width: '120px',
              direction: 'rtl',
              unicodeBidi: 'bidi-override'
            }}>
              <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
                {prefix}¥{formattedAmount}
              </span>
            </span>
          </div>
        );
      }
    },
    {
      title: '余额',
      dataIndex: 'balanceAfter',
      key: 'balanceAfter',
      width: 100,
      align: 'left' as const,
      render: (balance: string | number) => {
        const numBalance = typeof balance === 'string' ? parseFloat(balance) || 0 : (balance || 0);
        const formattedBalance = numBalance.toLocaleString('zh-CN', {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3
        });

        return (
          <div style={{ textAlign: 'left' }}>
            <span style={{
              fontFamily: 'monospace',
              textAlign: 'right',
              display: 'inline-block',
              minWidth: '120px',
              width: '120px',
              direction: 'rtl',
              unicodeBidi: 'bidi-override'
            }}>
              <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
                ¥{formattedBalance}
              </span>
            </span>
          </div>
        );
      }
    },
    {
      title: '操作时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (time: string) => time ? new Date(time).toLocaleString() : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: any) => {
        const buttonConfig = {
          buttons: [{
            key: 'view',
            text: '查看',
            type: 'primary' as const,
            size: 'small' as const,
            onClick: () => handleCostRecordView(record),
          }]
        };
        const { renderButtonGroup } = require('../../utils/ButtonConfig');
        return renderButtonGroup(buttonConfig, record);
      },
    }
  ];

  return (
    <div style={{ padding: '20px', height: 'calc(100vh - 40px)', display: 'flex', flexDirection: 'column' }}>
      {/* 刷新控制面板 */}
      <Card size="small" style={{ marginBottom: '12px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <span style={{ fontWeight: 500 }}>自动刷新控制：</span>
            <span style={{ color: autoRefresh ? '#52c41a' : '#faad14', marginLeft: 8 }}>
              {autoRefresh ? '已启用' : '已禁用'}
            </span>
          </Col>
          <Col>
            <Space>
              <Switch
                checkedChildren="自动刷新"
                unCheckedChildren="手动刷新"
                checked={autoRefresh}
                onChange={setAutoRefresh}
                size="small"
              />
              <Select
                value={refreshInterval / 1000 / 60}
                onChange={(value) => setRefreshInterval(value * 60 * 1000)}
                style={{ width: 120 }}
                size="small"
                disabled={!autoRefresh}
              >
                <Select.Option value={1}>1分钟</Select.Option>
                <Select.Option value={2}>2分钟</Select.Option>
                <Select.Option value={5}>5分钟</Select.Option>
                <Select.Option value={10}>10分钟</Select.Option>
              </Select>
              <Button
                size="small"
                icon={<ReloadOutlined />}
                onClick={() => {
                  fetchVendors();
                  fetchCostRecords(selectedVendor?.id, searchParams);
                }}
              >
                立即刷新
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 紧凑的统计卡片行 */}
      <Row gutter={[8, 8]} style={{ marginBottom: '16px' }}>
        <Col span={4}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Statistic
              title="通道"
              value={statistics.totalVendors}
              prefix={<WalletOutlined style={{ fontSize: '14px' }} />}
              valueStyle={{ fontSize: '16px' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Statistic
              title="总余额"
              value={statistics.totalBalance}
              precision={2}
              prefix={<DollarOutlined style={{ fontSize: '14px' }} />}
              valueStyle={{ fontSize: '16px', fontFamily: 'monospace' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Statistic
              title="总预算"
              value={statistics.totalBudget}
              precision={2}
              prefix={<DollarOutlined style={{ fontSize: '14px' }} />}
              valueStyle={{ fontSize: '16px', fontFamily: 'monospace' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Statistic
              title="总使用量"
              value={statistics.totalUsage}
              precision={2}
              prefix={<DollarOutlined style={{ fontSize: '14px' }} />}
              valueStyle={{ fontSize: '16px', fontFamily: 'monospace' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Statistic
              title="余额不足"
              value={statistics.lowBalanceVendors}
              valueStyle={{ color: '#cf1322', fontSize: '16px' }}
              prefix={<AlertOutlined style={{ fontSize: '14px' }} />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Statistic
              title="超预算"
              value={statistics.overBudgetVendors}
              valueStyle={{ color: '#fa8c16', fontSize: '16px' }}
              prefix={<AlertOutlined style={{ fontSize: '14px' }} />}
            />
          </Card>
        </Col>
      </Row>

      {/* 费用记录搜索面板 - 紧凑显示 */}
      <div style={{ marginBottom: '16px' }}>
        <GenericPanelSearch
          title="费用记录搜索"
          searchItems={searchItems}
          columns={4}
          onSearch={handleSearch}
          labelWidth={70}
          collapsible={true}
          defaultCollapsed={true}
        />
      </div>

      {/* 主要内容区域 - 左右对齐布局 */}
      <div style={{ flex: 1, display: 'flex', gap: '12px', minHeight: 0 }}>
        {/* 左侧：通道列表 */}
        <div style={{ width: '320px', flexShrink: 0 }}>
          <GenericPanelList
            title="通道列表"
            listData={listData}
            loading={loading}
            onSelect={handleVendorSelect}
            onRefresh={fetchVendors}
            height="calc(100vh - 400px)"
            showSearch={true}
            selectedId={selectedVendor?.id}
            menuItems={menuItems}
            onMenuClick={handleMenuClick}
          />
        </div>

        {/* 右侧：费用清单表格 */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <GenericPanelTable
            title={`费用清单${selectedVendor ? ` - ${selectedVendor.vendorName} (${selectedVendor.channelType})` : ''}`}
            buttons={tableButtons}
            loading={recordsLoading}
            refreshData={() => fetchCostRecords(selectedVendor?.id, searchParams)}
            resizableColumns={true}
            saveColumnWidths={true}
            storageKey="channel-cost-management-table"
            defaultPageSize={10}
            pagination={{
              current: pagination.current,
              pageSize: 10,
              total: filteredRecords.length > 0 ? filteredRecords.length : costRecords.length,
              showSizeChanger: false,
              showQuickJumper: false,
              showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
              position: ['bottomCenter'],
              size: 'small',
              style: {
                marginTop: '8px',
                paddingTop: '8px',
                borderTop: '1px solid #f0f0f0',
                background: '#fafafa'
              }
            }}
            onPaginationChange={handlePaginationChange}
            tableProps={{
              rowKey: (record) => record.id || Math.random().toString(),
              columns,
              dataSource: filteredRecords.length > 0 ? filteredRecords : costRecords,
              scroll: { x: 750, y: 'calc(100vh - 500px)' },
              size: 'small',
              pagination: false, // 禁用表格内置分页，使用外部分页
            }}
            cardProps={{
              style: { height: 'calc(100vh - 400px)', display: 'flex', flexDirection: 'column' },
              styles: {
                body: {
                  flex: 1,
                  overflow: 'hidden',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column'
                }
              }
            }}
          />
        </div>
      </div>

      {/* 余额管理模态框 */}
      {selectedVendor && (
        <SimpleBalanceManager
          vendor={selectedVendor}
          visible={balanceManagerVisible}
          onCancel={() => setBalanceManagerVisible(false)}
          onSuccess={handleBalanceUpdate}
        />
      )}
    </div>
  );
};

export default ChannelCostManagement;
