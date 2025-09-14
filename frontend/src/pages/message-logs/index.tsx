import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Row,
  Col,
  Tag,
  Progress,
  DatePicker,
  Select,
  Input,
  Button,
  Space,
  Collapse,
  Timeline,
  Badge,
  message,
  Spin,
  Modal,
  Switch
} from 'antd';
import GenericPanelTable from '../../components/generic/GenericPanelTable';
import GenericStatisticCards from '../../components/generic/GenericStatisticCards';
import {
  SearchOutlined,
  ReloadOutlined,
  DownloadOutlined,
  FilterOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined
} from '@ant-design/icons';

// 移除过时的 TabPane 导入
const { RangePicker } = DatePicker;
const { Panel } = Collapse;

// 类型定义
interface MessageSendLog {
  logId: string;
  messageId: string;
  channelId: string;
  channelType: 'sms' | 'email' | 'wechat' | 'dingtalk' | 'webhook';
  channelName: string;
  vendor: string;
  sendStatus: 'pending' | 'sending' | 'success' | 'failed' | 'timeout';
  sendContent: string;
  retryCount: number;
  maxRetryCount: number;
  timeoutMs: number;
  sendTime: string;
  responseTime: string;
  responseData: any;
  errorMessage: string;
  cost: number;
  priority: 'urgent' | 'normal' | 'low';
  messageType: string;
  createdAt: string;
  updatedAt: string;
}

interface ChannelPerformanceStats {
  channelId: string;
  channelName: string;
  channelType: string;
  vendor: string;
  successRate: number;
  avgResponseTime: number;
  avgCost: number;
  totalSendCount: number;
}

interface QueueStatusMonitor {
  queueName: string;
  queueType: 'pending' | 'retry' | 'priority';
  currentSize: number;
  maxSize: number;
  processingRatePerMinute: number;
  avgWaitTimeMs: number;
  status: 'normal' | 'warning' | 'critical';
  utilizationPercentage: number;
  alertLevel: 'normal' | 'warning' | 'critical';
}

interface LogFilters {
  dateRange: [string | undefined, string | undefined] | null;
  channelType: string;
  status: string;
  priority: string;
  vendor: string;
  searchText: string;
}

interface RealTimeStats {
  totalSent: number;
  successRate: number;
  avgResponseTime: number;
  totalCost: number;
  realtimeLogs: MessageSendLog[];
  channelRanking: ChannelPerformanceStats[];
  queueStatus: QueueStatusMonitor[];
}

const MessageLogsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('realtime');
  const [loading, setLoading] = useState(false);
  const [logData, setLogData] = useState<RealTimeStats>({
    totalSent: 0,
    successRate: 0,
    avgResponseTime: 0,
    totalCost: 0,
    realtimeLogs: [],
    channelRanking: [],
    queueStatus: []
  });
  const [contentModalVisible, setContentModalVisible] = useState(false);
  const [currentMessageContent, setCurrentMessageContent] = useState('');

  // 添加刷新控制状态
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(60000); // 默认60秒

  // 添加筛选状态
  const [filters, setFilters] = useState<LogFilters>({
    dateRange: null,
    channelType: 'all',
    status: 'all',
    priority: 'all',
    vendor: 'all',
    searchText: ''
  });

  // 模拟数据
  const mockData: RealTimeStats = {
    totalSent: 1250,
    successRate: 98.5,
    avgResponseTime: 245,
    totalCost: 156.78,
    realtimeLogs: [
      {
        logId: '1',
        messageId: 'msg_001',
        channelId: 'sms_001',
        channelType: 'sms',
        channelName: '短信通道',
        vendor: '阿里云',
        sendStatus: 'success',
        sendContent: '您的验证码是123456，5分钟内有效',
        retryCount: 0,
        maxRetryCount: 3,
        timeoutMs: 5000,
        sendTime: '2025-01-14T10:30:00Z',
        responseTime: '2025-01-14T10:30:02Z',
        responseData: { success: true, messageId: 'ali_123' },
        errorMessage: '',
        cost: 0.045,
        priority: 'normal',
        messageType: 'notification',
        createdAt: '2025-01-14T10:29:55Z',
        updatedAt: '2025-01-14T10:30:02Z'
      }
    ],
    channelRanking: [
      {
        channelId: 'sms_001',
        channelName: '短信通道',
        channelType: 'sms',
        vendor: '阿里云',
        successRate: 96.8,
        avgResponseTime: 650,
        avgCost: 0.045,
        totalSendCount: 850
      }
    ],
    queueStatus: [
      {
        queueName: '待处理队列',
        queueType: 'pending',
        currentSize: 45,
        maxSize: 1000,
        processingRatePerMinute: 120,
        avgWaitTimeMs: 2500,
        status: 'normal',
        utilizationPercentage: 4.5,
        alertLevel: 'normal'
      },
      {
        queueName: '重试队列',
        queueType: 'retry',
        currentSize: 8,
        maxSize: 100,
        processingRatePerMinute: 15,
        avgWaitTimeMs: 15000,
        status: 'normal',
        utilizationPercentage: 8,
        alertLevel: 'normal'
      },
      {
        queueName: '优先级队列',
        queueType: 'priority',
        currentSize: 3,
        maxSize: 50,
        processingRatePerMinute: 30,
        avgWaitTimeMs: 5000,
        status: 'normal',
        utilizationPercentage: 6,
        alertLevel: 'normal'
      }
    ]
  };

  // 查看消息内容
  const handleViewContent = (content: string) => {
    setCurrentMessageContent(content);
    setContentModalVisible(true);
  };

  // 关闭消息内容模态框
  const handleContentModalCancel = () => {
    setContentModalVisible(false);
    setCurrentMessageContent('');
  };

  // 获取实时数据
  const fetchRealTimeData = React.useCallback(async () => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLogData(mockData);
    } catch (error) {
      message.error('获取数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 实时数据更新
  useEffect(() => {
    fetchRealTimeData();
    let interval: NodeJS.Timeout | null = null;

    if (autoRefresh && activeTab === 'realtime') {
      interval = setInterval(() => {
        fetchRealTimeData();
      }, refreshInterval);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [activeTab, autoRefresh, refreshInterval]);

  // 实时日志表格列定义
  const realtimeColumns = [
    {
      title: '时间',
      dataIndex: 'sendTime',
      key: 'sendTime',
      width: 180,
      render: (text: string) => new Date(text).toLocaleString()
    },
    {
      title: '消息ID',
      dataIndex: 'messageId',
      key: 'messageId',
      width: 120,
      render: (text: string) => <Tag color="blue">{text.substring(0, 8)}...</Tag>
    },
    {
      title: '通道',
      dataIndex: 'channelType',
      key: 'channelType',
      width: 100,
      render: (text: string) => {
        const colors: Record<string, string> = { sms: 'green', email: 'blue', wechat: 'orange' };
        return <Tag color={colors[text]}>{text.toUpperCase()}</Tag>;
      }
    },
    {
      title: '供应商',
      dataIndex: 'vendor',
      key: 'vendor',
      width: 100
    },
    {
      title: '状态',
      dataIndex: 'sendStatus',
      key: 'sendStatus',
      width: 100,
      render: (status: string) => {
        const config: Record<string, { color: string; icon: React.ReactNode }> = {
          success: { color: 'green', icon: <CheckCircleOutlined /> },
          failed: { color: 'red', icon: <CloseCircleOutlined /> },
          pending: { color: 'orange', icon: <ClockCircleOutlined /> }
        };
        return <Tag color={config[status]?.color} icon={config[status]?.icon}>{status}</Tag>;
      }
    },
    {
      title: '重试次数',
      dataIndex: 'retryCount',
      key: 'retryCount',
      width: 100,
      render: (count: number) => count > 0 ? <Badge count={count} style={{ backgroundColor: '#faad14' }} /> : '-'
    },
    {
      title: '响应时间',
      dataIndex: 'responseTime',
      key: 'responseTime',
      width: 120,
      render: (text: string, record: MessageSendLog) => {
        const sendTime = new Date(record.sendTime).getTime();
        const responseTime = new Date(text).getTime();
        const duration = responseTime - sendTime;
        return `${duration}ms`;
      }
    },
    {
      title: '成本',
      dataIndex: 'cost',
      key: 'cost',
      width: 100,
      render: (cost: number) => `¥${cost.toFixed(4)}`
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (record: MessageSendLog) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          size="small"
          onClick={() => handleViewContent(record.sendContent)}
        >
          查看
        </Button>
      )
    }
  ];

  // 实时日志标签页
  const RealtimeLogsTab: React.FC = () => (
    <div>
      <GenericPanelTable
        title="实时日志"
        resizableColumns={true}
        saveColumnWidths={true}
        storageKey="message-logs-realtime-table"
        tableProps={{
          rowKey: (record) => record.logId || Math.random().toString(),
          columns: realtimeColumns,
          dataSource: logData.realtimeLogs,
          scroll: { x: 1200 },
          size: 'small',
          pagination: {
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          },
          onChange: undefined,
        }}
        cardProps={{
          size: 'small',
        }}
      />
    </div>
  );

  // 统计分析标签页
  const AnalyticsTab: React.FC = () => (
    <div>
      <Row gutter={16}>
        <Col span={12}>
          <Card title="通道成功率对比" size="small" style={{}}>
            {logData.channelRanking.map((channel, index) => (
              <div key={channel.channelId} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{channel.channelName}</span>
                  <span style={{ color: '#1890ff' }}>#{index + 1}</span>
                </div>
                <Progress
                  percent={channel.successRate}
                  size="small"
                  status={channel.successRate > 90 ? 'success' : 'normal'}
                />
                <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                  响应时间: {channel.avgResponseTime}ms | 成本: ¥{channel.avgCost}
                </div>
              </div>
            ))}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="今日发送趋势" size="small" style={{}}>
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              图表区域 - 显示今日发送趋势
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // 性能监控标签页
  const PerformanceTab: React.FC = () => (
    <div>
      <Row gutter={16}>
        <Col span={8}>
          <Card title="通道性能排行" size="small" style={{}}>
            {logData.channelRanking.map((channel, index) => (
              <div key={channel.channelId} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{channel.channelName}</span>
                  <span style={{ color: '#1890ff' }}>#{index + 1}</span>
                </div>
                <Progress
                  percent={channel.successRate}
                  size="small"
                  status={channel.successRate > 90 ? 'success' : 'normal'}
                />
                <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                  响应时间: {channel.avgResponseTime}ms | 成本: ¥{channel.avgCost}
                </div>
              </div>
            ))}
          </Card>
        </Col>
        <Col span={8}>
          <Card title="系统健康状态" size="small" style={{}}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>短信服务</span>
                <Tag color="green">健康</Tag>
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>
                响应时间: 650ms | 成功率: 96.8%
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>邮件服务</span>
                <Tag color="green">健康</Tag>
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>
                响应时间: 1200ms | 成功率: 92.3%
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>微信服务</span>
                <Tag color="orange">警告</Tag>
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>
                响应时间: 2500ms | 成功率: 85.2%
              </div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="队列状态监控" size="small" style={{}}>
            {logData.queueStatus.map((queue) => (
              <div key={queue.queueName} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{queue.queueName}</span>
                  <Tag color={queue.status === 'normal' ? 'green' : 'red'}>
                    {queue.status}
                  </Tag>
                </div>
                <Progress
                  percent={queue.utilizationPercentage}
                  size="small"
                  status={queue.status === 'critical' ? 'exception' : 'normal'}
                />
                <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                  队列大小: {queue.currentSize}/{queue.maxSize}
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  );

  // 失败分析标签页
  const FailuresTab: React.FC = () => (
    <div>
      <Row gutter={16}>
        <Col span={12}>
          <Card title="失败原因统计" size="small" style={{}}>
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              图表区域 - 显示失败原因分布
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="失败趋势分析" size="small" style={{}}>
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              图表区域 - 显示失败趋势
            </div>
          </Card>
        </Col>
      </Row>

      <GenericPanelTable
        title="失败详情列表"
        resizableColumns={true}
        saveColumnWidths={true}
        storageKey="message-logs-failed-table"
        tableProps={{
          rowKey: (record) => record.logId || Math.random().toString(),
          columns: [
            { title: '时间', dataIndex: 'sendTime', render: (text: string) => new Date(text).toLocaleString() },
            { title: '消息ID', dataIndex: 'messageId' },
            { title: '通道', dataIndex: 'channelType' },
            { title: '失败原因', dataIndex: 'errorMessage' },
            { title: '重试次数', dataIndex: 'retryCount' },
            { title: '解决方案', dataIndex: 'solution', render: () => '检查网络连接' }
          ],
          dataSource: logData.realtimeLogs.filter(log => log.sendStatus === 'failed'),
          pagination: { pageSize: 10 },
          size: 'small',
          onChange: undefined,
        }}
        cardProps={{
          size: 'small',
          style: { marginTop: 16 },
        }}
      />
    </div>
  );

  // 队列状态标签页
  const QueueStatusTab: React.FC = () => (
    <div>
      <Row gutter={16}>
        <Col span={8}>
          <Card title="待处理队列" size="small" style={{}}>
            <Timeline>
              {logData.realtimeLogs.filter(log => log.sendStatus === 'pending').slice(0, 5).map((item) => (
                <Timeline.Item key={item.logId}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.messageId.substring(0, 8)}...</span>
                    <Tag color="orange">等待中</Tag>
                  </div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    {item.channelType} | 优先级: {item.priority}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="重试队列" size="small" style={{}}>
            <Timeline>
              {logData.realtimeLogs.filter(log => log.retryCount > 0).slice(0, 5).map((item) => (
                <Timeline.Item key={item.logId}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.messageId.substring(0, 8)}...</span>
                    <Tag color="red">重试 {item.retryCount}/3</Tag>
                  </div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    {item.errorMessage}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="优先级队列" size="small" style={{}}>
            <Timeline>
              {logData.realtimeLogs.filter(log => log.priority === 'urgent').slice(0, 5).map((item) => (
                <Timeline.Item key={item.logId}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.messageId.substring(0, 8)}...</span>
                    <Tag color="green">优先级 {item.priority}</Tag>
                  </div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    预计处理时间: 5分钟
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // 智能推荐标签页
  const RecommendationTab: React.FC = () => (
    <div>
      <Row gutter={16}>
        <Col span={12}>
          <Card title="最佳通道推荐" size="small" style={{}}>
            {logData.channelRanking.map((channel, index) => (
              <div key={channel.channelId} style={{ marginBottom: 12, padding: 8, border: '1px solid #1890ff', borderRadius: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 'bold' }}>{channel.channelName}</span>
                  <Tag color="blue">推荐度: {(95 - index * 5).toFixed(1)}</Tag>
                </div>
                <div style={{ fontSize: 12, color: '#666' }}>
                  成功率: {channel.successRate}% | 响应时间: {channel.avgResponseTime}ms | 成本: ¥{channel.avgCost}
                </div>
                <div style={{ fontSize: 12, color: '#1890ff', marginTop: 4 }}>
                  推荐理由: 高成功率，低延迟，成本适中
                </div>
              </div>
            ))}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="优化建议" size="small" style={{}}>
            <Collapse>
              <Panel header="提升微信通道成功率" key="1">
                <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
                  当前微信通道成功率较低，建议检查网络连接和API配置
                </div>
                <div style={{ fontSize: 12, color: '#1890ff' }}>
                  预期效果: 成功率提升至95%以上
                </div>
                <div style={{ fontSize: 12, color: '#52c41a', marginTop: 4 }}>
                  实施难度: 中等
                </div>
              </Panel>
              <Panel header="优化重试策略" key="2">
                <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
                  建议对失败消息采用指数退避重试策略
                </div>
                <div style={{ fontSize: 12, color: '#1890ff' }}>
                  预期效果: 减少无效重试，提高整体成功率
                </div>
                <div style={{ fontSize: 12, color: '#52c41a', marginTop: 4 }}>
                  实施难度: 低
                </div>
              </Panel>
            </Collapse>
          </Card>
        </Col>
      </Row>
    </div>
  );

  return (
    <div className="message-logs-page">
      <Spin spinning={loading}>
        <Card
          title="消息发送日志中心"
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
              <Button icon={<ReloadOutlined />} onClick={() => fetchRealTimeData()}>
                刷新
              </Button>
              <Button icon={<DownloadOutlined />} type="primary">
                导出日志
              </Button>
            </Space>
          }
        >
          {/* 筛选器区域 */}
          <Card size="small" style={{ marginBottom: 16 }}>
            <Row gutter={16} align="middle">
              <Col span={4}>
                <RangePicker
                  placeholder={['开始日期', '结束日期']}
                  onChange={(dates) => setFilters({...filters, dateRange: dates ? [dates[0]?.format('YYYY-MM-DD'), dates[1]?.format('YYYY-MM-DD')] : null})}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={3}>
                <Select
                  placeholder="通道类型"
                  value={filters.channelType}
                  onChange={(value) => setFilters({...filters, channelType: value})}
                  style={{ width: '100%' }}
                >
                  <Select.Option value="all">全部通道</Select.Option>
                  <Select.Option value="sms">短信</Select.Option>
                  <Select.Option value="email">邮件</Select.Option>
                  <Select.Option value="wechat">微信</Select.Option>
                </Select>
              </Col>
              <Col span={3}>
                <Select
                  placeholder="发送状态"
                  value={filters.status}
                  onChange={(value) => setFilters({...filters, status: value})}
                  style={{ width: '100%' }}
                >
                  <Select.Option value="all">全部状态</Select.Option>
                  <Select.Option value="success">成功</Select.Option>
                  <Select.Option value="failed">失败</Select.Option>
                  <Select.Option value="pending">待发送</Select.Option>
                </Select>
              </Col>
              <Col span={3}>
                <Select
                  placeholder="优先级"
                  value={filters.priority}
                  onChange={(value) => setFilters({...filters, priority: value})}
                  style={{ width: '100%' }}
                >
                  <Select.Option value="all">全部优先级</Select.Option>
                  <Select.Option value="urgent">紧急</Select.Option>
                  <Select.Option value="normal">普通</Select.Option>
                  <Select.Option value="low">低</Select.Option>
                </Select>
              </Col>
              <Col span={3}>
                <Select
                  placeholder="供应商"
                  value={filters.vendor}
                  onChange={(value) => setFilters({...filters, vendor: value})}
                  style={{ width: '100%' }}
                >
                  <Select.Option value="all">全部供应商</Select.Option>
                  <Select.Option value="aliyun">阿里云</Select.Option>
                  <Select.Option value="tencent">腾讯云</Select.Option>
                  <Select.Option value="huawei">华为云</Select.Option>
                </Select>
              </Col>
              <Col span={4}>
                <Input
                  placeholder="搜索消息ID或内容"
                  prefix={<SearchOutlined />}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={4}>
                <Button icon={<FilterOutlined />} type="primary">
                  应用筛选
                </Button>
              </Col>
            </Row>
          </Card>

          {/* 统计概览 */}
          <GenericStatisticCards
            data={[
              {
                key: 'totalSent',
                title: '今日发送总数',
                value: logData.totalSent,
                prefix: <CheckCircleOutlined />,
                valueStyle: { color: '#52c41a' }
              },
              {
                key: 'successRate',
                title: '成功率',
                value: logData.successRate,
                suffix: '%',
                prefix: <CheckCircleOutlined />,
                valueStyle: { color: '#1890ff' }
              },
              {
                key: 'avgResponseTime',
                title: '平均响应时间',
                value: logData.avgResponseTime,
                suffix: 'ms',
                prefix: <ClockCircleOutlined />,
                valueStyle: { color: '#faad14' }
              },
              {
                key: 'totalCost',
                title: '今日成本',
                value: logData.totalCost,
                suffix: '元',
                prefix: <DollarOutlined />,
                precision: 2,
                valueStyle: { color: '#f5222d' }
              }
            ]}
            columns={4}
            gutter={[16, 16]}
            bottomMargin={16}
          />

          {/* 主要内容区域 */}
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            type="card"
            items={[
              {
                key: 'realtime',
                label: '实时日志',
                children: <RealtimeLogsTab />
              },
              {
                key: 'analytics',
                label: '统计分析',
                children: <AnalyticsTab />
              },
              {
                key: 'performance',
                label: '性能监控',
                children: <PerformanceTab />
              },
              {
                key: 'failures',
                label: '失败分析',
                children: <FailuresTab />
              },
              {
                key: 'queue',
                label: '队列状态',
                children: <QueueStatusTab />
              },
              {
                key: 'recommendation',
                label: '智能推荐',
                children: <RecommendationTab />
              }
            ]}
          />
        </Card>
      </Spin>

      {/* 消息内容查看模态框 */}
      <Modal
        title="消息内容"
        open={contentModalVisible}
        onCancel={handleContentModalCancel}
        footer={null}
        width={600}
        centered
      >
        <div style={{
          padding: '16px',
          backgroundColor: '#f5f5f5',
          borderRadius: '6px',
          minHeight: '200px',
          maxHeight: '400px',
          overflow: 'auto'
        }}>
          <div style={{
            margin: 0,
            fontSize: '14px',
            lineHeight: '1.6',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}>
            {currentMessageContent || '暂无内容'}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MessageLogsPage;
