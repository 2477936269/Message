import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Tag,
  Progress,
  Button,
  Space,
  Row,
  Col,
  Badge,
  message,
  Spin,
  Modal,
  Descriptions,
  Tooltip,
  Form,
  InputNumber,
  Switch,
  Select,
  Input
} from 'antd';
import {
  ReloadOutlined,
  EyeOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  PlayCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

// 导入服务和配置
import MessageQueueService, { QueueItem, QueueStats, QueueConfig } from '../../service/messageQueueService';
import GenericPanelSearch from '../../components/generic/GenericPanelSearch';
import GenericPanelTable from '../../components/generic/GenericPanelTable';
import GenericStatisticCards from '../../components/generic/GenericStatisticCards';
import {
  QUEUE_TYPES,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  CHANNEL_CONFIG,
  REFRESH_INTERVAL,
  SEARCH_ITEMS
} from './config';
import './style.css';



const MessageQueue: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [queueData, setQueueData] = useState<QueueItem[]>([]);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [queueConfigs, setQueueConfigs] = useState<QueueConfig[]>([]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentItem, setCurrentItem] = useState<QueueItem | null>(null);
  const [configModalVisible, setConfigModalVisible] = useState(false);
  const [currentQueueConfig, setCurrentQueueConfig] = useState<QueueConfig | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [configForm] = Form.useForm();
  const [searchParams, setSearchParams] = useState<any>({});

  // 添加数据源切换状态
  const [useRealData, setUseRealData] = useState(false);

  // 添加刷新控制状态
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(60000); // 默认60秒

  // 获取队列数据
  const fetchQueueData = useCallback(async (params?: any) => {
    setLoading(true);
    try {
      if (useRealData) {
        // 使用真实API
        const response = await MessageQueueService.getQueueItems(params);
        const statsResponse = await MessageQueueService.getQueueStats();
        const configsResponse = await MessageQueueService.getQueueConfigs();

        setQueueData(response.data.items);
        setQueueStats(statsResponse.data);
        setQueueConfigs(configsResponse.data);
      } else {
        // 使用模拟数据（开发环境）
        let mockData = MessageQueueService.getMockQueueItems();

        // 应用搜索过滤
        if (params) {
          mockData = filterQueueItems(mockData, params);
        }

        const mockStats = MessageQueueService.getMockQueueStats();
        const mockConfigs = MessageQueueService.getMockQueueConfigs();

        setQueueData(mockData);
        setQueueStats(mockStats);
        setQueueConfigs(mockConfigs);
      }
    } catch (error) {
      message.error('获取队列数据失败');
    } finally {
      setLoading(false);
    }
  }, [useRealData]);

  // 过滤队列项
  const filterQueueItems = (items: QueueItem[], params: any) => {
    return items.filter(item => {
      if (params.status && item.status !== params.status) return false;
      if (params.priority && item.priority !== params.priority) return false;
      if (params.queueType && item.queueType !== params.queueType) return false;
      if (params.channelType && item.channelType !== params.channelType) return false;
      if (params.messageType && item.messageType !== params.messageType) return false;
      if (params.sender && !item.sender?.includes(params.sender)) return false;
      if (params.recipient && !item.recipient?.includes(params.recipient)) return false;
      if (params.retryCount !== undefined && item.retryCount !== params.retryCount) return false;
      if (params.dateRange && params.dateRange.length === 2) {
        const itemDate = new Date(item.createdAt);
        const startDate = new Date(params.dateRange[0]);
        const endDate = new Date(params.dateRange[1]);
        if (itemDate < startDate || itemDate > endDate) return false;
      }
      return true;
    });
  };

  // 处理搜索
  const handleSearch = useCallback((values: any) => {
    console.log('搜索条件:', values);

    // 处理搜索参数
    const processedValues = { ...values } as Record<string, any>;

    // 处理日期范围参数
    if (values.dateRange && Array.isArray(values.dateRange) && values.dateRange.length === 2) {
      // 确保日期对象有效
      if (values.dateRange[0] && values.dateRange[1]) {
        processedValues.startTime = values.dateRange[0].format('YYYY-MM-DD');
        processedValues.endTime = values.dateRange[1].format('YYYY-MM-DD');
      }
      delete processedValues.dateRange;
    }

    // 清理空值
    Object.keys(processedValues).forEach(key => {
      if ((processedValues as Record<string, any>)[key] === '' ||
          (processedValues as Record<string, any>)[key] === null ||
          (processedValues as Record<string, any>)[key] === undefined) {
        delete (processedValues as Record<string, any>)[key];
      }
    });

    setSearchParams(processedValues);
    fetchQueueData(processedValues);
  }, [fetchQueueData]);

  // 查看队列项详情
  const handleViewDetail = (record: QueueItem) => {
    setCurrentItem(record);
    setDetailVisible(true);
  };

  // 渲染状态标签
  const renderStatus = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
    if (!config) return <Tag color="default">{status}</Tag>;

    const icons: Record<string, React.ReactNode> = {
      ClockCircleOutlined: <ClockCircleOutlined />,
      PlayCircleOutlined: <PlayCircleOutlined />,
      CheckCircleOutlined: <CheckCircleOutlined />,
      CloseCircleOutlined: <CloseCircleOutlined />,
      ExclamationCircleOutlined: <ExclamationCircleOutlined />
    };

    return <Tag color={config.color} icon={icons[config.icon]}>{config.label}</Tag>;
  };

  // 渲染优先级标签
  const renderPriority = (priority: string) => {
    const config = PRIORITY_CONFIG[priority as keyof typeof PRIORITY_CONFIG];
    if (!config) return <Tag color="default">{priority}</Tag>;
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  // 渲染通道类型标签
  const renderChannelType = (type: string) => {
    const config = CHANNEL_CONFIG[type as keyof typeof CHANNEL_CONFIG];
    if (!config) return <Tag color="default">{type.toUpperCase()}</Tag>;
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  // 渲染多通道状态
  const renderMultiChannelStatus = (record: QueueItem) => {
    if (record.channelType !== 'multi' || !record.channelStatuses) {
      return renderChannelType(record.channelType);
    }

    const statusColors = {
      success: 'success',
      failed: 'error',
      pending: 'processing',
      processing: 'warning'
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <div style={{ fontSize: '10px', color: '#666', marginBottom: '2px' }}>
          多通道消息
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px' }}>
          {Object.entries(record.channelStatuses).map(([channel, status]) => (
            <Tag
              key={channel}
              color={statusColors[status as keyof typeof statusColors] || 'default'}
              style={{ fontSize: '10px', padding: '0 4px', margin: 0 }}
            >
              {channel.toUpperCase()}: {status}
            </Tag>
          ))}
        </div>
      </div>
    );
  };

  // 渲染整体状态
  const renderOverallStatus = (record: QueueItem) => {
    if (!record.overallStatus) {
      return renderStatus(record.status);
    }

    const statusMap = {
      success: { color: 'success', text: '全部成功', icon: <CheckCircleOutlined /> },
      partial_failed: { color: 'warning', text: '部分失败', icon: <ExclamationCircleOutlined /> },
      failed: { color: 'error', text: '全部失败', icon: <CloseCircleOutlined /> },
      pending: { color: 'processing', text: '等待中', icon: <ClockCircleOutlined /> }
    };

    const config = statusMap[record.overallStatus as keyof typeof statusMap];
    if (!config) return renderStatus(record.status);

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <Tag color={config.color} icon={config.icon}>
          {config.text}
        </Tag>
        {record.channelType === 'multi' && (
          <div style={{ fontSize: '10px', color: '#666' }}>
            ({record.successChannels?.length || 0}/{Object.keys(record.channelStatuses || {}).length})
          </div>
        )}
      </div>
    );
  };

  // 渲染队列类型
  const renderQueueType = (type: string) => {
    const config = QUEUE_TYPES[type as keyof typeof QUEUE_TYPES];
    if (!config) return <Tag color="default">{type}</Tag>;
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  // 处理配置编辑
  const handleConfigEdit = (config: QueueConfig) => {
    setCurrentQueueConfig(config);
    setIsEditing(true);
    configForm.setFieldsValue(config);
    setConfigModalVisible(true);
  };

  // 开始编辑配置
  const handleStartEdit = () => {
    setIsEditing(true);
    configForm.setFieldsValue(currentQueueConfig);
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setIsEditing(false);
    configForm.resetFields();
  };

  // 保存配置
  const handleSaveConfig = async () => {
    try {
      const values = await configForm.validateFields();
      const updatedConfig = { ...currentQueueConfig, ...values };

      // 更新本地状态
      setQueueConfigs(prev =>
        prev.map(config =>
          config.queueName === updatedConfig.queueName ? updatedConfig : config
        )
      );

      // 开发环境使用模拟数据，生产环境调用API
      if (process.env.NODE_ENV === 'development') {
        // 模拟API调用延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        message.success('配置保存成功');
      } else {
        // 生产环境调用真实API
        await MessageQueueService.updateQueueConfig(updatedConfig);
        message.success('配置保存成功');
      }

      setIsEditing(false);
      setCurrentQueueConfig(updatedConfig);
    } catch (error) {
      message.error('配置保存失败');
      console.error('配置保存失败:', error);
    }
  };

  // 切换队列状态
  const handleToggleQueueStatus = async (config: QueueConfig) => {
    try {
      const newStatus: 'active' | 'paused' | 'stopped' = config.status === 'active' ? 'paused' : 'active';
      const updatedConfig: QueueConfig = { ...config, status: newStatus };

      // 更新本地状态
      setQueueConfigs(prev =>
        prev.map(c => c.queueName === config.queueName ? updatedConfig : c)
      );

      // 开发环境使用模拟数据，生产环境调用API
      if (process.env.NODE_ENV === 'development') {
        // 模拟API调用延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        message.success(`队列已${newStatus === 'active' ? '启动' : '暂停'}`);
      } else {
        // 生产环境调用真实API
        await MessageQueueService.toggleQueueStatus(config.queueName, newStatus);
        message.success(`队列已${newStatus === 'active' ? '启动' : '暂停'}`);
      }
    } catch (error) {
      message.error('切换队列状态失败');
      console.error('切换队列状态失败:', error);
    }
  };

  // 渲染队列配置卡片
  const renderQueueConfigCard = (config: QueueConfig, index: number) => (
    <Col span={6} key={index}>
      <Card size="small"
        title={
          <Space>
            <span>{config.queueName}</span>
            <Tag color={config.status === 'active' ? 'green' : 'red'}>
              {config.status === 'active' ? '运行中' : '已停止'}
            </Tag>
          </Space>
        }
        extra={
          <Button
            type="link"
            size="small"
            onClick={() => handleConfigEdit(config)}
          >
            配置
          </Button>
        }
      >
        <div style={{ fontSize: '12px' }}>
          <div>最大容量: {config.maxSize}</div>
          <div>处理速率: {config.processingRate}/分钟</div>
          <div>当前数量: {config.currentSize}</div>
          <div>最大重试: {config.maxRetryCount}</div>
        </div>
      </Card>
    </Col>
  );

  // 表格列配置
  const columns = [
    {
      title: '消息ID',
      dataIndex: 'messageId',
      key: 'messageId',
      width: 120,
      render: (text: string) => <Tag color="blue">{text.substring(0, 8)}...</Tag>
    },
    {
      title: '队列名称',
      dataIndex: 'queueName',
      key: 'queueName',
      width: 120
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => renderPriority(priority)
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string, record: QueueItem) => renderOverallStatus(record)
    },
    {
      title: '消息类型',
      dataIndex: 'messageType',
      key: 'messageType',
      width: 100
    },
    {
      title: '队列类型',
      dataIndex: 'queueType',
      key: 'queueType',
      width: 100,
      render: (type: string) => renderQueueType(type)
    },
    {
      title: '通道类型',
      dataIndex: 'channelType',
      key: 'channelType',
      width: 150,
      render: (type: string, record: QueueItem) => renderMultiChannelStatus(record)
    },
    {
      title: '重试次数',
      dataIndex: 'retryCount',
      key: 'retryCount',
      width: 100,
      render: (count: number) => (
        <Badge count={count} style={{ backgroundColor: count > 0 ? '#faad14' : '#d9d9d9' }} />
      )
    },
    {
      title: '预计等待时间',
      dataIndex: 'estimatedWaitTime',
      key: 'estimatedWaitTime',
      width: 120,
      render: (time: number) => time > 0 ? `${time}ms` : '-'
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (text: string) => new Date(text).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (record: QueueItem) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          size="small"
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
      )
    }
  ];

  // 初始化数据
  useEffect(() => {
    fetchQueueData();
    let interval: NodeJS.Timeout | null = null;

    if (autoRefresh) {
      interval = setInterval(fetchQueueData, refreshInterval);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoRefresh, refreshInterval]);

  return (
    <div className="message-queue-page">
      <Spin spinning={loading}>
        {/* 搜索面板 */}
        <GenericPanelSearch
          title="队列搜索"
          searchItems={SEARCH_ITEMS}
          columns={3}
          onSearch={handleSearch}
          labelWidth={80}
        />

        <Card
          title="消息队列状态监控"
          extra={
            <Space>
              <Switch
                checkedChildren="自动刷新"
                unCheckedChildren="手动刷新"
                checked={autoRefresh}
                onChange={setAutoRefresh}
                size="small"
              />
              <Select
                value={refreshInterval / 1000}
                onChange={(value) => setRefreshInterval(value * 1000)}
                style={{ width: 100 }}
                size="small"
                disabled={!autoRefresh}
              >
                <Select.Option value={30}>30秒</Select.Option>
                <Select.Option value={60}>1分钟</Select.Option>
                <Select.Option value={120}>2分钟</Select.Option>
                <Select.Option value={300}>5分钟</Select.Option>
              </Select>
              <Button icon={<ReloadOutlined />} onClick={() => fetchQueueData()}>
                刷新
              </Button>
            </Space>
          }
          style={{ marginTop: 16 }}
        >
          {/* 统计概览 */}
          {queueStats && (
            <GenericStatisticCards
              data={[
                {
                  key: 'totalItems',
                  title: '队列总项数',
                  value: queueStats.totalItems,
                  prefix: <InfoCircleOutlined />,
                  valueStyle: { color: '#1890ff' }
                },
                {
                  key: 'waitingItems',
                  title: '等待处理',
                  value: queueStats.waitingItems,
                  prefix: <ClockCircleOutlined />,
                  valueStyle: { color: '#faad14' }
                },
                {
                  key: 'processingItems',
                  title: '处理中',
                  value: queueStats.processingItems,
                  prefix: <PlayCircleOutlined />,
                  valueStyle: { color: '#52c41a' }
                },
                {
                  key: 'errorRate',
                  title: '错误率',
                  value: queueStats.errorRate,
                  suffix: '%',
                  prefix: <WarningOutlined />,
                  valueStyle: { color: '#f5222d' }
                }
              ]}
              columns={4}
              gutter={[16, 16]}
              bottomMargin={16}
            />
          )}

          {/* 队列配置概览 */}
          <Card title="队列配置概览" size="small" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              {queueConfigs.map((config, index) => renderQueueConfigCard(config, index))}
            </Row>
          </Card>

          {/* 数据源切换开关 */}
          <Card size="small" style={{ marginBottom: 16 }}>
            <Row justify="space-between" align="middle">
              <Col>
                <span style={{ fontWeight: 500 }}>数据源：</span>
                <span style={{ color: useRealData ? '#52c41a' : '#faad14', marginLeft: 8 }}>
                  {useRealData ? '真实数据' : '模拟数据'}
                </span>
              </Col>
              <Col>
                <Space>
                  <Switch
                    checkedChildren="真实数据"
                    unCheckedChildren="模拟数据"
                    checked={useRealData}
                    onChange={(checked) => {
                      setUseRealData(checked);
                      message.info(`已切换到${checked ? '真实数据' : '模拟数据'}模式`);
                    }}
                  />
                  <Button
                    size="small"
                    onClick={() => fetchQueueData(searchParams)}
                    loading={loading}
                  >
                    刷新数据
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>

          {/* 队列项列表 */}
          <GenericPanelTable
            title="队列项详情"
            loading={loading}
            refreshData={() => fetchQueueData()}
            resizableColumns={true}
            saveColumnWidths={true}
            storageKey="message-queue-table"
            tableProps={{
              rowKey: (record) => record.id || Math.random().toString(),
              columns,
              dataSource: queueData,
              scroll: { x: 1400 },
              size: 'small',
              onChange: undefined,
            }}
            cardProps={{
              size: 'small',
            }}
          />
        </Card>

        {/* 队列项详情模态框 */}
        <Modal
          title="队列项详情"
          open={detailVisible}
          onCancel={() => setDetailVisible(false)}
          footer={null}
          width={800}
        >
          {currentItem && (
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="消息ID">
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  backgroundColor: '#f0f8ff',
                  borderRadius: 6,
                  border: '1px solid #d6e4ff',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  wordBreak: 'break-all'
                }}>
                  <Tag color="blue" style={{ margin: 0, fontFamily: 'monospace' }}>
                    {currentItem.messageId}
                  </Tag>
                  <Button
                    type="link"
                    size="small"
                    style={{ padding: 0, fontSize: '12px' }}
                    onClick={() => {
                      navigator.clipboard.writeText(currentItem.messageId);
                      message.success('消息ID已复制到剪贴板');
                    }}
                  >
                    复制
                  </Button>
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="队列名称">
                {currentItem.queueName}
              </Descriptions.Item>
              <Descriptions.Item label="优先级">
                {renderPriority(currentItem.priority)}
              </Descriptions.Item>
              <Descriptions.Item label="整体状态">
                {renderOverallStatus(currentItem)}
              </Descriptions.Item>
              <Descriptions.Item label="消息类型">
                {currentItem.messageType}
              </Descriptions.Item>
              <Descriptions.Item label="通道类型">
                {renderMultiChannelStatus(currentItem)}
              </Descriptions.Item>
              <Descriptions.Item label="重试次数">
                <Badge count={currentItem.retryCount} style={{ backgroundColor: '#faad14' }} />
                / {currentItem.maxRetryCount}
              </Descriptions.Item>
              <Descriptions.Item label="发送方">
                {currentItem.sender}
              </Descriptions.Item>
              <Descriptions.Item label="接收方">
                {currentItem.recipient}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(currentItem.createdAt).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="预计等待时间">
                {currentItem.estimatedWaitTime > 0 ? `${currentItem.estimatedWaitTime}ms` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="消息内容">
                <div style={{
                  maxHeight: 100,
                  overflow: 'auto',
                  padding: 8,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4
                }}>
                  {currentItem.content}
                </div>
              </Descriptions.Item>
              {currentItem.channelType === 'multi' && currentItem.channelStatuses && (
                <>
                  <Descriptions.Item label="通道状态详情">
                    <div style={{
                      padding: 8,
                      backgroundColor: '#f8f9fa',
                      borderRadius: 4,
                      border: '1px solid #e9ecef'
                    }}>
                      <div style={{ marginBottom: 8, fontWeight: 'bold' }}>各通道发送状态：</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {Object.entries(currentItem.channelStatuses).map(([channel, status]) => (
                          <div key={channel} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            backgroundColor: status === 'success' ? '#f6ffed' :
                                           status === 'failed' ? '#fff2f0' :
                                           status === 'pending' ? '#e6f7ff' : '#fff7e6',
                            borderRadius: 4,
                            border: `1px solid ${status === 'success' ? '#b7eb8f' :
                                               status === 'failed' ? '#ffccc7' :
                                               status === 'pending' ? '#91d5ff' : '#ffe58f'}`
                          }}>
                            <span style={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: status === 'success' ? '#52c41a' :
                                             status === 'failed' ? '#ff4d4f' :
                                             status === 'pending' ? '#1890ff' : '#faad14'
                            }} />
                            <span style={{ fontWeight: 'bold' }}>{channel.toUpperCase()}:</span>
                            <span>{status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Descriptions.Item>
                  <Descriptions.Item label="成功通道">
                    {currentItem.successChannels?.length ? currentItem.successChannels.join(', ') : '无'}
                  </Descriptions.Item>
                  <Descriptions.Item label="失败通道">
                    {currentItem.failedChannels?.length ? currentItem.failedChannels.join(', ') : '无'}
                  </Descriptions.Item>
                  <Descriptions.Item label="等待通道">
                    {currentItem.pendingChannels?.length ? currentItem.pendingChannels.join(', ') : '无'}
                  </Descriptions.Item>
                  <Descriptions.Item label="通道优先级">
                    {currentItem.channelPriority || '无'}
                  </Descriptions.Item>
                </>
              )}
            </Descriptions>
          )}
        </Modal>

        {/* 队列配置模态框 */}
        <Modal
          title={`队列配置 - ${currentQueueConfig?.queueName}`}
          open={configModalVisible}
          onCancel={() => {
            setConfigModalVisible(false);
            setIsEditing(false);
            configForm.resetFields();
          }}
          footer={
            isEditing ? [
              <Button key="cancel" onClick={handleCancelEdit}>
                取消
              </Button>,
              <Button key="save" type="primary" onClick={handleSaveConfig}>
                保存
              </Button>
            ] : [
              <Button key="edit" type="primary" onClick={handleStartEdit}>
                编辑配置
              </Button>
            ]
          }
          width={700}
        >
          {currentQueueConfig && (
            <div>
              {isEditing ? (
                <Form
                  form={configForm}
                  layout="vertical"
                  initialValues={currentQueueConfig}
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        label="最大容量"
                        name="maxSize"
                        rules={[{ required: true, message: '请输入最大容量' }]}
                      >
                        <InputNumber
                          min={1}
                          max={10000}
                          style={{ width: '100%' }}
                          placeholder="请输入最大容量"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="处理速率 (项/分钟)"
                        name="processingRate"
                        rules={[{ required: true, message: '请输入处理速率' }]}
                      >
                        <InputNumber
                          min={1}
                          max={1000}
                          style={{ width: '100%' }}
                          placeholder="请输入处理速率"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        label="最大重试次数"
                        name="maxRetryCount"
                        rules={[{ required: true, message: '请输入最大重试次数' }]}
                      >
                        <InputNumber
                          min={0}
                          max={10}
                          style={{ width: '100%' }}
                          placeholder="请输入最大重试次数"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="重试间隔 (毫秒)"
                        name="retryInterval"
                        rules={[{ required: true, message: '请输入重试间隔' }]}
                      >
                        <InputNumber
                          min={1000}
                          max={60000}
                          step={1000}
                          style={{ width: '100%' }}
                          placeholder="请输入重试间隔"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={8}>
                      <Form.Item
                        label="队列状态"
                        name="status"
                      >
                        <Select>
                          <Select.Option value="active">运行中</Select.Option>
                          <Select.Option value="paused">已暂停</Select.Option>
                          <Select.Option value="stopped">已停止</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        label="自动重试"
                        name="autoRetry"
                        valuePropName="checked"
                      >
                        <Switch />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        label="优先级队列"
                        name="priority"
                        valuePropName="checked"
                      >
                        <Switch />
                      </Form.Item>
                    </Col>
                  </Row>

                                     {/* 死信队列配置 - 只在非死信队列中显示 */}
                   {currentQueueConfig?.queueName !== '死信队列' && (
                     <Row gutter={16}>
                       <Col span={24}>
                         <Form.Item
                           label="死信队列配置"
                           style={{ marginBottom: 8 }}
                         >
                           <div style={{
                             padding: 12,
                             backgroundColor: '#f8f9fa',
                             borderRadius: 6,
                             border: '1px solid #e9ecef'
                           }}>
                             <Row gutter={16}>
                               <Col span={6}>
                                 <Form.Item
                                   label="启用死信队列"
                                   name="deadLetterEnabled"
                                   valuePropName="checked"
                                 >
                                   <Switch />
                                 </Form.Item>
                               </Col>
                               <Col span={6}>
                                 <Form.Item
                                   label="重试阈值"
                                   name="deadLetterThreshold"
                                   rules={[
                                     {
                                       required: true,
                                       message: '请输入重试阈值',
                                       validator: (_, value) => {
                                         const enabled = configForm.getFieldValue('deadLetterEnabled');
                                         if (enabled && (!value || value < 1)) {
                                           return Promise.reject('重试阈值必须大于0');
                                         }
                                         return Promise.resolve();
                                       }
                                     }
                                   ]}
                                 >
                                   <InputNumber
                                     min={1}
                                     max={10}
                                     style={{ width: '100%' }}
                                     placeholder="重试次数"
                                   />
                                 </Form.Item>
                               </Col>
                               <Col span={6}>
                                 <Form.Item
                                   label="死信队列名称"
                                   name="deadLetterQueueName"
                                   rules={[
                                     {
                                       required: true,
                                       message: '请输入死信队列名称',
                                       validator: (_, value) => {
                                         const enabled = configForm.getFieldValue('deadLetterEnabled');
                                         if (enabled && !value) {
                                           return Promise.reject('请输入死信队列名称');
                                         }
                                         return Promise.resolve();
                                       }
                                     }
                                   ]}
                                 >
                                   <Input placeholder="死信队列名称" />
                                 </Form.Item>
                               </Col>
                               <Col span={6}>
                                 <Form.Item
                                   label="保留天数"
                                   name="deadLetterRetentionDays"
                                   rules={[
                                     {
                                       required: true,
                                       message: '请输入保留天数',
                                       validator: (_, value) => {
                                         const enabled = configForm.getFieldValue('deadLetterEnabled');
                                         if (enabled && (!value || value < 1)) {
                                           return Promise.reject('保留天数必须大于0');
                                         }
                                         return Promise.resolve();
                                       }
                                     }
                                   ]}
                                 >
                                   <InputNumber
                                     min={1}
                                     max={365}
                                     style={{ width: '100%' }}
                                     placeholder="保留天数"
                                   />
                                 </Form.Item>
                               </Col>
                             </Row>
                           </div>
                         </Form.Item>
                       </Col>
                     </Row>
                   )}
                </Form>
              ) : (
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="队列名称">
                {currentQueueConfig.queueName}
              </Descriptions.Item>
              <Descriptions.Item label="最大容量">
                {currentQueueConfig.maxSize}
              </Descriptions.Item>
              <Descriptions.Item label="当前大小">
                {currentQueueConfig.currentSize}
              </Descriptions.Item>
              <Descriptions.Item label="使用率">
                <Progress
                  percent={Math.round((currentQueueConfig.currentSize / currentQueueConfig.maxSize) * 100)}
                  size="small"
                  status={currentQueueConfig.currentSize / currentQueueConfig.maxSize > 0.8 ? 'exception' : 'normal'}
                />
              </Descriptions.Item>
              <Descriptions.Item label="处理速率">
                {currentQueueConfig.processingRate} 项/分钟
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={currentQueueConfig.status === 'active' ? 'green' : 'red'}>
                  {currentQueueConfig.status === 'active' ? '运行中' : '已停止'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="自动重试">
                <Tag color={currentQueueConfig.autoRetry ? 'green' : 'red'}>
                  {currentQueueConfig.autoRetry ? '启用' : '禁用'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="最大重试次数">
                {currentQueueConfig.maxRetryCount}
              </Descriptions.Item>
              <Descriptions.Item label="重试间隔">
                {currentQueueConfig.retryInterval}ms
              </Descriptions.Item>
              <Descriptions.Item label="优先级队列">
                <Tag color={currentQueueConfig.priority ? 'purple' : 'default'}>
                  {currentQueueConfig.priority ? '是' : '否'}
                </Tag>
              </Descriptions.Item>

                                     {/* 死信队列配置信息 - 只在非死信队列中显示 */}
                   {currentQueueConfig.queueName !== '死信队列' && (
                     <Descriptions.Item label="死信队列">
                       <div style={{
                         padding: 8,
                         backgroundColor: '#f8f9fa',
                         borderRadius: 4,
                         border: '1px solid #e9ecef'
                       }}>
                         <Row gutter={16}>
                           <Col span={6}>
                             <div><strong>启用状态:</strong></div>
                             <Tag color={currentQueueConfig.deadLetterEnabled ? 'green' : 'red'}>
                               {currentQueueConfig.deadLetterEnabled ? '启用' : '禁用'}
                             </Tag>
                           </Col>
                           <Col span={6}>
                             <div><strong>重试阈值:</strong></div>
                             <span>{currentQueueConfig.deadLetterThreshold} 次</span>
                           </Col>
                           <Col span={6}>
                             <div><strong>死信队列:</strong></div>
                             <span>{currentQueueConfig.deadLetterQueueName || '未设置'}</span>
                           </Col>
                           <Col span={6}>
                             <div><strong>保留天数:</strong></div>
                             <span>{currentQueueConfig.deadLetterRetentionDays} 天</span>
                           </Col>
                         </Row>
                       </div>
                     </Descriptions.Item>
                   )}
            </Descriptions>
              )}
            </div>
          )}
        </Modal>
      </Spin>
    </div>
  );
};

export default MessageQueue;
