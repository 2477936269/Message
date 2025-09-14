import { SearchItemConfig } from '../../../components/generic/GenericPanelSearch';
import { FormItemConfig } from '../../../components/generic/GenericModalForm';
import { TableButtonConfig } from '../../../components/generic/GenericPanelTable';

// 通道接口定义（重新添加供应商字段）
export type { Channel } from '../../../types/channel';

// 搜索项配置（重新添加供应商搜索）
export const searchItems: SearchItemConfig[] = [
  {
    name: 'nameContains',
    label: '通道名称',
    type: 'input',
    props: { placeholder: '通道名称包含内容' },
  },
  {
    name: 'type',
    label: '通道类型',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'email', label: '邮件' },
      { value: 'sms', label: '短信' },
      { value: 'wechat', label: '微信' },
      { value: 'wecom', label: '企业微信' },
      { value: 'dingtalk', label: '钉钉' },
    ],
    props: { placeholder: '请选择通道类型' },
  },
  {
    name: 'status',
    label: '通道状态',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'normal', label: '正常' },
      { value: 'maintenance', label: '维护中' },
      { value: 'disabled', label: '禁用' },
    ],
    props: { placeholder: '请选择通道状态' },
  },
  {
    name: 'vendor',
    label: '供应商',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: '阿里云', label: '阿里云' },
      { value: '腾讯云', label: '腾讯云' },
      { value: '腾讯', label: '腾讯' },
      { value: '钉钉', label: '钉钉' },
      { value: '自建', label: '自建' },
      { value: 'SendGrid', label: 'SendGrid' },
      { value: '华为云', label: '华为云' },
      { value: '网易云', label: '网易云' },
    ],
    props: { placeholder: '请选择供应商' },
  },
  {
    name: 'dateRange',
    label: '创建时间',
    type: 'dateRange',
    props: {
      placeholder: ['开始日期', '结束日期'],
    },
  },
];

// 表格按钮配置
export const tableButtons: TableButtonConfig[] = [
  {
    key: 'refresh',
    icon: 'ReloadOutlined',
    onClick: () => {},
    text: '刷新',
  },
  {
    key: 'add',
    type: 'primary',
    ghost: true,
    icon: 'PlusOutlined',
    onClick: () => {},
    text: '新建通道',
  },
];

// 表单配置（重新添加供应商字段）
export const formItems: FormItemConfig[] = [
  {
    name: 'name',
    label: '通道名称',
    type: 'input',
    rules: [
      { required: true, message: '请输入通道名称' },
      { max: 100, message: '通道名称不能超过100个字符' },
    ],
    props: {
      placeholder: '请输入通道名称',
    },
  },
  {
    name: 'type',
    label: '通道类型',
    type: 'select',
    rules: [{ required: true, message: '请选择通道类型' }],
    props: { placeholder: '请选择通道类型' },
    options: [
      { value: 'email', label: '邮件' },
      { value: 'sms', label: '短信' },
      { value: 'wechat', label: '微信' },
      { value: 'wecom', label: '企业微信' },
      { value: 'dingtalk', label: '钉钉' },
    ],
  },
  {
    name: 'vendor',
    label: '供应商',
    type: 'select',
    rules: [{ required: true, message: '请选择供应商' }],
    props: { placeholder: '请选择供应商' },
    options: [
      { value: '阿里云', label: '阿里云' },
      { value: '腾讯云', label: '腾讯云' },
      { value: '腾讯', label: '腾讯' },
      { value: '钉钉', label: '钉钉' },
      { value: '自建', label: '自建' },
      { value: 'SendGrid', label: 'SendGrid' },
      { value: '华为云', label: '华为云' },
      { value: '网易云', label: '网易云' },
    ],
  },
  {
    name: 'status',
    label: '通道状态',
    type: 'select',
    rules: [{ required: true, message: '请选择通道状态' }],
    props: { placeholder: '请选择通道状态' },
    options: [
      { value: 'normal', label: '正常' },
      { value: 'maintenance', label: '维护中' },
      { value: 'disabled', label: '禁用' },
    ],
  },
  {
    name: 'config',
    label: '配置信息',
    type: 'textarea',
    props: {
      placeholder: '请输入通道配置信息（JSON格式）',
      rows: 4,
    },
  },
  // 新增：价格和余额设置
  {
    name: 'costPerMessage',
    label: '单条消息成本(元)',
    type: 'number',
    rules: [
      { required: true, message: '请输入单条消息成本' },
      { type: 'number', min: 0, message: '成本不能为负数' },
    ],
    props: {
      placeholder: '请输入单条消息成本，如：0.05',
      step: 0.001,
      precision: 4,
    },
  },
  {
    name: 'monthlyBudget',
    label: '月度预算(元)',
    type: 'number',
    rules: [
      { required: true, message: '请输入月度预算' },
      { type: 'number', min: 0, message: '预算不能为负数' },
    ],
    props: {
      placeholder: '请输入月度预算，如：1000',
      step: 0.01,
      precision: 2,
    },
  },
  {
    name: 'currentBalance',
    label: '当前余额(元)',
    type: 'number',
    rules: [
      { required: true, message: '请输入当前余额' },
      { type: 'number', min: 0, message: '余额不能为负数' },
    ],
    props: {
      placeholder: '请输入当前余额，如：500',
      step: 0.01,
      precision: 2,
    },
  },
  {
    name: 'balanceAlertThreshold',
    label: '余额警报阈值(元)',
    type: 'number',
    rules: [
      { required: true, message: '请输入余额警报阈值' },
      { type: 'number', min: 0, message: '阈值不能为负数' },
    ],
    props: {
      placeholder: '请输入余额警报阈值，如：100',
      step: 0.01,
      precision: 2,
    },
  },
  {
    name: 'balanceAlertEnabled',
    label: '启用余额警报',
    type: 'switch',
    props: {
      checkedChildren: '启用',
      unCheckedChildren: '禁用',
    },
  },
];

// 搜索参数处理器
export const channelSearchParamProcessor = (values: any) => {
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
    if (processedValues[key] === '' || processedValues[key] === null || processedValues[key] === undefined) {
      delete processedValues[key];
    }
  });

  return processedValues;
};

// 优化说明：
// 1. 移除了Channel接口中的vendor字段
// 2. 移除了搜索项中的供应商筛选
// 3. 移除了表单中的供应商选择
// 4. 供应商信息完全由配置表管理
// 5. 通道只关注类型和状态，配置关注具体的供应商和参数
