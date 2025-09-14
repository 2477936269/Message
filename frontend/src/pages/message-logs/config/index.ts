// 消息日志页面配置

// 通道类型选项
export const channelTypeOptions = [
  { value: 'all', label: '全部通道' },
  { value: 'sms', label: '短信' },
  { value: 'email', label: '邮件' },
  { value: 'wechat', label: '微信' },
  { value: 'dingtalk', label: '钉钉' },
  { value: 'webhook', label: 'Webhook' }
];

// 发送状态选项
export const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'success', label: '成功' },
  { value: 'failed', label: '失败' },
  { value: 'pending', label: '待发送' },
  { value: 'sending', label: '发送中' },
  { value: 'timeout', label: '超时' }
];

// 优先级选项
export const priorityOptions = [
  { value: 'all', label: '全部优先级' },
  { value: 'urgent', label: '紧急' },
  { value: 'normal', label: '普通' },
  { value: 'low', label: '低' }
];

// 供应商选项
export const vendorOptions = [
  { value: 'all', label: '全部供应商' },
  { value: 'aliyun', label: '阿里云' },
  { value: 'tencent', label: '腾讯云' },
  { value: 'huawei', label: '华为云' },
  { value: 'baidu', label: '百度云' }
];

// 表格列配置
export const realtimeLogsColumns = [
  {
    title: '时间',
    dataIndex: 'sendTime',
    key: 'sendTime',
    width: 180,
    fixed: 'left' as const
  },
  {
    title: '消息ID',
    dataIndex: 'messageId',
    key: 'messageId',
    width: 120
  },
  {
    title: '通道',
    dataIndex: 'channelType',
    key: 'channelType',
    width: 100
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
    width: 100
  },
  {
    title: '重试次数',
    dataIndex: 'retryCount',
    key: 'retryCount',
    width: 100
  },
  {
    title: '响应时间',
    dataIndex: 'responseTime',
    key: 'responseTime',
    width: 120
  },
  {
    title: '成本',
    dataIndex: 'cost',
    key: 'cost',
    width: 100
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right' as const
  }
];

// 页面配置
export const pageConfig = {
  // 实时更新间隔（毫秒）
  realtimeUpdateInterval: 30000,

  // 表格分页配置
  tablePagination: {
    pageSize: 20,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条记录`
  },

  // 图表配置
  chartConfig: {
    height: 300,
    colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1']
  },

  // 告警阈值配置
  alertThresholds: {
    successRate: 90, // 成功率低于90%告警
    responseTime: 2000, // 响应时间超过2000ms告警
    queueUtilization: 80, // 队列利用率超过80%告警
    costPerMessage: 0.1 // 单条消息成本超过0.1元告警
  }
};

// 默认筛选条件
export const defaultFilters = {
  dateRange: null,
  channelType: 'all',
  status: 'all',
  priority: 'all',
  vendor: 'all',
  searchText: ''
};

// 模拟数据配置
export const mockDataConfig = {
  // 是否启用模拟数据
  enabled: true,

  // 模拟数据更新间隔
  updateInterval: 5000,

  // 模拟数据量
  logCount: 100,

  // 通道配置
  channels: [
    { id: 'sms_001', name: '短信通道', type: 'sms', vendor: '阿里云' },
    { id: 'email_001', name: '邮件通道', type: 'email', vendor: '腾讯云' },
    { id: 'wechat_001', name: '微信通道', type: 'wechat', vendor: '华为云' }
  ],

  // 状态分布
  statusDistribution: {
    success: 0.85,
    failed: 0.10,
    pending: 0.03,
    sending: 0.02
  },

  // 成本范围
  costRange: {
    sms: { min: 0.04, max: 0.06 },
    email: { min: 0.01, max: 0.03 },
    wechat: { min: 0.02, max: 0.04 }
  }
};
