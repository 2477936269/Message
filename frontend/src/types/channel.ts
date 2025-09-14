// 共享的通道类型定义
export interface Channel {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'wechat' | 'wecom' | 'dingtalk';
  status: 'normal' | 'maintenance' | 'disabled';
  vendor: string; // 重新添加供应商字段
  hasCostTag: boolean; // 添加收费标签字段
  config: Record<string, any>;
  // 新增：价格和余额监控字段
  costPerMessage?: number; // 单条消息成本(元)
  monthlyBudget?: number; // 月度预算(元)
  currentBalance?: number; // 当前余额(元)
  balanceAlertThreshold?: number; // 余额警报阈值(元)
  balanceAlertEnabled?: boolean; // 是否启用余额警报
  monthlyUsageCount?: number; // 月度使用次数
  monthlyUsageAmount?: number; // 月度使用金额
  lastBalanceUpdate?: string; // 最后余额更新时间
  successRate?: number;
  totalSent?: number;
  todaySent?: number;
  createdAt: string;
  updatedAt: string;
}

// 通道查询参数（重新添加vendor筛选）
export interface ChannelQueryParams {
  pageNum?: number;
  pageSize?: number;
  nameContains?: string;
  type?: string;
  status?: string;
  vendor?: string; // 重新添加供应商筛选参数
  hasCostTag?: boolean; // 添加收费标签筛选参数
  dateRange?: any[];
  startTime?: string;
  endTime?: string;
}

// 通道创建参数（重新添加vendor字段）
export interface CreateChannelParams {
  name: string;
  type: string;
  vendor: string; // 重新添加供应商字段
  hasCostTag?: boolean; // 添加收费标签字段
  config?: Record<string, any>;
}

// 通道更新参数
export interface UpdateChannelParams extends CreateChannelParams {
  id: string;
  status?: string;
}
