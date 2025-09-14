import { SearchItemConfig } from '../../../components/generic/GenericPanelSearch';
import { FormItemConfig } from '../../../components/generic/GenericModalForm';

// 通道接口定义
export interface Channel {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'wechat' | 'dingtalk';
  status: 'normal' | 'maintenance' | 'disabled';
  vendor: string;
  config: any;
  successRate?: number;
  totalSent?: number;
  todaySent?: number;
  createdAt: string;
  updatedAt: string;
}

// 搜索项配置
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
      { value: '钉钉', label: '钉钉' },
      { value: '企业微信', label: '企业微信' },
      { value: '自建', label: '自建' },
      { value: 'SendGrid', label: 'SendGrid' },
    ],
    props: {
      placeholder: '请选择供应商',
      allowClear: true,
      showSearch: true,
      filterOption: (input: string, option: any) =>
        option?.label?.toLowerCase().indexOf(input.toLowerCase()) >= 0
    },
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
      { value: 'dingtalk', label: '钉钉' },
    ],
  },
  {
    name: 'vendor',
    label: '供应商',
    type: 'select',
    rules: [{ required: true, message: '请选择供应商' }],
    props: {
      placeholder: '请选择供应商',
      showSearch: true,
      filterOption: (input: string, option: any) =>
        option?.label?.toLowerCase().indexOf(input.toLowerCase()) >= 0
    },
    options: [
      { value: '阿里云', label: '阿里云' },
      { value: '腾讯云', label: '腾讯云' },
      { value: '钉钉', label: '钉钉' },
      { value: '企业微信', label: '企业微信' },
      { value: '自建', label: '自建' },
      { value: 'SendGrid', label: 'SendGrid' },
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
];

// 移除模拟数据，现在使用真实API
