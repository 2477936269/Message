import { SearchItemConfig } from '../../../components/generic/GenericPanelSearch';
import {  } from '../../../components/generic/GenericPanelTable';
import { FormItemConfig } from '../../../components/generic/GenericModalForm';

// 规则接口定义
export interface Rule {
  id: string;
  name: string;
  description: string;
  messageTypes: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channels: string[];
  conditions: any[];
  actions: any[];
  isActive: boolean;
  hitCount: number;
  createdAt: string;
  updatedAt: string;
}

// 搜索项配置
export const searchItems: SearchItemConfig[] = [
  {
    name: 'nameContains',
    label: '规则名称',
    type: 'input',
    props: { placeholder: '规则名称包含内容' },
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
    name: 'isActive',
    label: '状态',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'true', label: '启用' },
      { value: 'false', label: '禁用' },
    ],
    props: { placeholder: '请选择状态' },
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

// 表单配置
export const formItems: FormItemConfig[] = [
  {
    name: 'name',
    label: '规则名称',
    type: 'input',
    rules: [
      { required: true, message: '请输入规则名称' },
      { max: 100, message: '规则名称不能超过100个字符' },
    ],
    props: {
      placeholder: '请输入规则名称',
    },
  },
  {
    name: 'description',
    label: '规则描述',
    type: 'textarea',
    rules: [
      { max: 500, message: '描述不能超过500个字符' },
    ],
    props: {
      placeholder: '请输入规则描述',
      rows: 3,
    },
  },
  {
    name: 'messageTypes',
    label: '消息类型',
    type: 'select',
    rules: [{ required: true, message: '请选择消息类型' }],
    props: {
      placeholder: '请选择消息类型',
      mode: 'multiple',
    },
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
    name: 'isActive',
    label: '规则状态',
    type: 'switch',
    props: {
      checkedChildren: '启用',
      unCheckedChildren: '禁用',
    },
  },
];

// 移除模拟数据，现在使用真实API
