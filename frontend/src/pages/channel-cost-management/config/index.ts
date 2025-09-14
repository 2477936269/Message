import { SearchItemConfig } from '../../../components/generic/GenericPanelSearch';
import { TableButtonConfig } from '../../../components/generic/GenericPanelTable';

// 费用记录接口定义
export interface CostRecord {
  id: string;
  vendor: string;
  channelName: string;
  operationType: 'deposit' | 'withdraw' | 'reset' | 'usage' | 'refund';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  vendorBalanceBefore: number;
  vendorBalanceAfter: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

// 搜索项配置
export const searchItems: SearchItemConfig[] = [
  {
    name: 'messageId',
    label: '消息ID',
    type: 'input',
    props: { placeholder: '请输入消息ID' },
  },
  {
    name: 'channelName',
    label: '通道名称',
    type: 'input',
    props: { placeholder: '请输入通道名称' },
  },
  {
    name: 'vendor',
    label: '供应商',
    type: 'input',
    props: { placeholder: '请输入供应商名称' },
  },
  {
    name: 'operationType',
    label: '收支类型',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'deposit', label: '充值' },
      { value: 'withdraw', label: '扣费' },
      { value: 'usage', label: '使用' },
      { value: 'refund', label: '退款' },
    ],
    props: { placeholder: '请选择收支类型' },
  },
  {
    name: 'amountRange',
    label: '金额范围',
    type: 'numberRange',
    props: {
      min: 0,
      precision: 2
    },
  },
  {
    name: 'dateRange',
    label: '操作时间',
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
    key: 'settings',
    icon: 'SettingOutlined',
    onClick: () => {},
    text: '设置',
  },
];

