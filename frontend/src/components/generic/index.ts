// 导出所有通用组件
export { default as GenericPanelSearch, type SearchItemConfig } from './GenericPanelSearch';
export { default as GenericPanelTable, type TableButtonConfig } from './GenericPanelTable';
export { default as GenericModalForm, type FormItemConfig } from './GenericModalForm';
export { default as GenericStatisticCards } from './GenericStatisticCards';
export { default as GenericPanelList } from './GenericPanelList';
export { default as GenericPanelTransfer } from './GenericPanelTransfer';
export { default as GenericModalTransfer } from './GenericModalTransfer';
export { default as GenericPanelTree } from './GenericPanelTree';
export { default as GenericBalanceManager } from './GenericBalanceManager';
export { default as ChangePasswordModal } from './ChangePasswordModal';

// 导出类型定义
export interface StatisticCardConfig {
  key: string;
  title: string;
  value: number;
  prefix?: React.ReactNode;
  suffix?: string;
  iconName?: string;
  color?: string;
  trend?: {
    value: number;
    isUp: boolean;
  };
}

