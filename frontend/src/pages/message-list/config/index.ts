import { SearchItemConfig } from '../../../components/generic/GenericPanelSearch';
import { TableButtonConfig } from '../../../components/generic/GenericPanelTable';
import { FormItemConfig } from '../../../components/generic/GenericModalForm';

// 消息接口定义
export interface Message {
  id: string;
  title: string;
  content: string;
  messageType: 'notification' | 'alert' | 'reminder' | 'marketing';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'sending' | 'sent' | 'failed';
  channels: string[];
  targetAudience: string[];
  sendTime?: string;
  sendType?: 'immediate' | 'scheduled' | 'custom';
  customTimeRange?: {
    startTime: string;
    endTime: string;
  };
  createdAt: string;
  updatedAt: string;
}



// 搜索项配置
export const searchItems: SearchItemConfig[] = [
  {
    name: 'titleContains',
    label: '消息标题',
    type: 'input',
    props: { placeholder: '消息标题包含内容' },
  },
  {
    name: 'messageType',
    label: '消息类型',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'notification', label: '通知' },
      { value: 'alert', label: '警报' },
      { value: 'reminder', label: '提醒' },
      { value: 'marketing', label: '营销' },
    ],
    props: { placeholder: '请选择消息类型' },
  },
  {
    name: 'priority',
    label: '优先级',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'low', label: '低' },
      { value: 'medium', label: '中' },
      { value: 'high', label: '高' },
      { value: 'urgent', label: '紧急' },
    ],
    props: { placeholder: '请选择优先级' },
  },
  {
    name: 'status',
    label: '发送状态',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'pending', label: '待发送' },
      { value: 'sending', label: '发送中' },
      { value: 'sent', label: '已发送' },
      { value: 'failed', label: '发送失败' },
    ],
    props: { placeholder: '请选择发送状态' },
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
    text: '新建',
  },
];

// 表单配置
export const formItems: FormItemConfig[] = [
  {
    name: 'title',
    label: '消息标题',
    type: 'input',
    rules: [
      { required: true, message: '请输入消息标题' },
      { max: 100, message: '标题不能超过100个字符' },
    ],
    props: {
      placeholder: '请输入消息标题',
    },
  },
  {
    name: 'content',
    label: '消息内容',
    type: 'textarea',
    rules: [
      { required: true, message: '请输入消息内容' },
      { max: 1000, message: '内容不能超过1000个字符' },
    ],
    props: {
      placeholder: '请输入消息内容',
      rows: 4,
    },
  },
  {
    name: 'messageType',
    label: '消息类型',
    type: 'select',
    rules: [{ required: true, message: '请选择消息类型' }],
    props: { placeholder: '请选择消息类型' },
    options: [
      { value: 'notification', label: '通知' },
      { value: 'alert', label: '警报' },
      { value: 'reminder', label: '提醒' },
      { value: 'marketing', label: '营销' },
    ],
  },
  {
    name: 'priority',
    label: '优先级',
    type: 'select',
    rules: [{ required: true, message: '请选择优先级' }],
    props: { placeholder: '请选择优先级' },
    options: [
      { value: 'low', label: '低' },
      { value: 'medium', label: '中' },
      { value: 'high', label: '高' },
      { value: 'urgent', label: '紧急' },
    ],
  },
  {
    name: 'channels',
    label: '发送通道',
    type: 'select',
    rules: [{ required: true, message: '请选择发送通道' }],
    props: {
      placeholder: '请选择发送通道',
      mode: 'multiple',
    },
    options: [
      { value: 'email', label: '邮件' },
      { value: 'sms', label: '短信' },
      { value: 'wechat', label: '微信' },
      { value: 'dingtalk', label: '钉钉' },
    ],
  },
  {
    name: 'targetAudience',
    label: '目标受众',
    type: 'select',
    rules: [{ required: true, message: '请选择目标受众' }],
    props: {
      placeholder: '请选择目标受众',
      mode: 'multiple',
    },
    options: [
      { value: 'all_users', label: '所有用户' },
      { value: 'admin_users', label: '管理员' },
      { value: 'vip_users', label: 'VIP用户' },
      { value: 'new_users', label: '新用户' },
      { value: 'security_team', label: '安全团队' },
      { value: 'project_team', label: '项目团队' },
    ],
  },
  {
    name: 'sendType',
    label: '发送方式',
    type: 'radio',
    rules: [{ required: true, message: '请选择发送方式' }],
    props: {
      options: [
        { value: 'immediate', label: '立即发送' },
        { value: 'scheduled', label: '定时发送' },
        { value: 'custom', label: '自定义时间' },
      ],
    },
  },
  {
    name: 'sendTime',
    label: '发送时间',
    type: 'dateTimePicker',
    rules: [
      {
        required: true,
        message: '请选择发送时间',
        validator: (rule: any, value: any, callback: any) => {
          const sendType = rule.field?.form?.getFieldValue('sendType');
          if (sendType === 'scheduled' && !value) {
            callback('定时发送时必须选择发送时间');
          } else {
            callback();
          }
        },
      },
    ],
    props: {
      placeholder: '请选择发送时间',
      showTime: true,
      format: 'YYYY-MM-DD HH:mm:ss',
      disabledDate: (current: any) => {
        return current && current < new Date();
      },
    },
    dependencies: ['sendType'],
    show: (values: any) => values.sendType === 'scheduled',
  },
  {
    name: 'customTimeRange',
    label: '自定义时间范围',
    type: 'dateRange',
    rules: [
      {
        required: true,
        message: '请选择自定义时间范围',
        validator: (rule: any, value: any, callback: any) => {
          const sendType = rule.field?.form?.getFieldValue('sendType');
          if (sendType === 'custom' && (!value || !value[0] || !value[1])) {
            callback('自定义时间时必须选择时间范围');
          } else {
            callback();
          }
        },
      },
    ],
    props: {
      placeholder: ['开始时间', '结束时间'],
      showTime: true,
      format: 'YYYY-MM-DD HH:mm:ss',
      disabledDate: (current: any) => {
        return current && current < new Date();
      },
    },
    dependencies: ['sendType'],
    show: (values: any) => values.sendType === 'custom',
  },

];

// 注意：模拟数据已移除，现在使用真实API接口
