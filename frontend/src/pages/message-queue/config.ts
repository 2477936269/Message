// 消息队列页面配置

// 队列类型配置
export const QUEUE_TYPES = {
  pending: { label: '待处理队列', color: 'blue' },
  retry: { label: '重试队列', color: 'orange' },
  priority: { label: '优先级队列', color: 'purple' },
  dead_letter: { label: '死信队列', color: 'red' }
};

// 状态配置
export const STATUS_CONFIG = {
  waiting: { label: '等待中', color: 'orange', icon: 'ClockCircleOutlined' },
  processing: { label: '处理中', color: 'blue', icon: 'PlayCircleOutlined' },
  completed: { label: '已完成', color: 'green', icon: 'CheckCircleOutlined' },
  failed: { label: '失败', color: 'red', icon: 'CloseCircleOutlined' },
  retrying: { label: '重试中', color: 'purple', icon: 'ExclamationCircleOutlined' }
};

// 优先级配置
export const PRIORITY_CONFIG = {
  urgent: { label: '紧急', color: 'red' },
  high: { label: '高', color: 'orange' },
  normal: { label: '普通', color: 'blue' },
  low: { label: '低', color: 'green' }
};

// 通道类型配置
export const CHANNEL_CONFIG = {
  sms: { label: '短信', color: 'green' },
  email: { label: '邮件', color: 'blue' },
  wechat: { label: '微信', color: 'orange' },
  dingtalk: { label: '钉钉', color: 'purple' },
  webhook: { label: 'Webhook', color: 'cyan' },
  multi: { label: '多通道', color: 'magenta' }
};

// 搜索项配置
export const SEARCH_ITEMS = [
  {
    name: 'messageId',
    label: '消息ID',
    type: 'input' as const,
    props: {
      placeholder: '请输入消息ID (支持部分匹配)',
      allowClear: true
    },
  },
  {
    name: 'queueType',
    label: '队列类型',
    type: 'select' as const,
    options: [
      { value: '', label: '全部' },
      { value: 'pending', label: '待处理队列' },
      { value: 'retry', label: '重试队列' },
      { value: 'priority', label: '优先级队列' },
      { value: 'dead_letter', label: '死信队列' },
    ],
    props: { placeholder: '请选择队列类型' },
  },
  {
    name: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { value: '', label: '全部' },
      { value: 'waiting', label: '等待中' },
      { value: 'processing', label: '处理中' },
      { value: 'completed', label: '已完成' },
      { value: 'failed', label: '失败' },
      { value: 'retrying', label: '重试中' },
    ],
    props: { placeholder: '请选择状态' },
  },
  {
    name: 'priority',
    label: '优先级',
    type: 'select' as const,
    options: [
      { value: '', label: '全部' },
      { value: 'urgent', label: '紧急' },
      { value: 'high', label: '高' },
      { value: 'normal', label: '普通' },
      { value: 'low', label: '低' },
    ],
    props: { placeholder: '请选择优先级' },
  },
  {
    name: 'messageType',
    label: '消息类型',
    type: 'input' as const,
    props: { placeholder: '请输入消息类型' },
  },
  {
    name: 'channelType',
    label: '通道类型',
    type: 'select' as const,
    options: [
      { value: '', label: '全部' },
      { value: 'sms', label: '短信' },
      { value: 'email', label: '邮件' },
      { value: 'wechat', label: '微信' },
      { value: 'dingtalk', label: '钉钉' },
      { value: 'webhook', label: 'Webhook' },
      { value: 'multi', label: '多通道' },
    ],
    props: { placeholder: '请选择通道类型' },
  },
  {
    name: 'sender',
    label: '发送方',
    type: 'input' as const,
    props: { placeholder: '请输入发送方' },
  },
  {
    name: 'recipient',
    label: '接收方',
    type: 'input' as const,
    props: { placeholder: '请输入接收方' },
  },
  {
    name: 'retryCount',
    label: '重试次数',
    type: 'inputNumber' as const,
    props: {
      placeholder: '请输入重试次数',
      min: 0,
      max: 10
    },
  },
  {
    name: 'dateRange',
    label: '创建时间',
    type: 'dateRange' as const,
    props: {
      placeholder: ['开始日期', '结束日期'],
    },
  },
];

// 表格列配置
export const TABLE_COLUMNS = [
  { title: '消息ID', key: 'messageId', width: 120, fixed: false },
  { title: '队列名称', key: 'queueName', width: 120, fixed: false },
  { title: '优先级', key: 'priority', width: 80, fixed: false },
  { title: '状态', key: 'status', width: 100, fixed: false },
  { title: '消息类型', key: 'messageType', width: 100, fixed: false },
  { title: '通道类型', key: 'channelType', width: 100, fixed: false },
  { title: '重试次数', key: 'retryCount', width: 100, fixed: false },
  { title: '预计等待时间', key: 'estimatedWaitTime', width: 120, fixed: false },
  { title: '创建时间', key: 'createdAt', width: 160, fixed: false },
  { title: '操作', key: 'action', width: 120, fixed: 'right' }
];

// 统计卡片配置
export const STATS_CARDS = [
  {
    key: 'totalItems',
    title: '队列总项数',
    icon: 'InfoCircleOutlined',
    color: '#1890ff'
  },
  {
    key: 'waitingItems',
    title: '等待处理',
    icon: 'ClockCircleOutlined',
    color: '#faad14'
  },
  {
    key: 'processingItems',
    title: '处理中',
    icon: 'PlayCircleOutlined',
    color: '#52c41a'
  },
  {
    key: 'errorRate',
    title: '错误率',
    icon: 'WarningOutlined',
    color: '#f5222d',
    suffix: '%'
  }
];

// 刷新间隔配置（毫秒）
export const REFRESH_INTERVAL = 30000;

// 分页配置
export const PAGINATION_CONFIG = {
  pageSize: 20,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`
};
