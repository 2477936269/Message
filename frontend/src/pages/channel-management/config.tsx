import { configManager } from '../../utils/ConfigManager';
import { Tag } from 'antd';
// 通道管理配置
export const channelConfig = {
  search: {
    items: configManager.generateSearchConfig([
      { name: 'channelName', label: '通道名称', type: 'input' },
      { name: 'channelType', label: '通道类型', type: 'select', options: configManager.getChannelTypeOptions() },
      { name: 'status', label: '状态', type: 'select', options: configManager.getStatusOptions() },
      { name: 'vendor', label: '供应商', type: 'input' },
      { name: 'dateRange', label: '创建时间', type: 'dateRange' },
    ])
  },
  table: {
    columns: [
      ...configManager.generateTableColumns([
        { title: '通道名称', dataIndex: 'name', type: 'text', width: 150 },
        { title: '通道类型', dataIndex: 'type', type: 'tag', options: configManager.getChannelTypeOptions() },
        { title: '供应商', dataIndex: 'vendor', type: 'text', width: 120 },
        { title: '收费标签', dataIndex: 'hasCostTag', type: 'tag', width: 100, render: (hasCostTag: boolean) => (
          <Tag color={hasCostTag ? 'green' : 'default'}>
            {hasCostTag ? '收费' : '免费'}
          </Tag>
        )},
        { title: '状态', dataIndex: 'status', type: 'status' },
        { title: '创建时间', dataIndex: 'createdAt', type: 'date', width: 180 },
        { title: '更新时间', dataIndex: 'updatedAt', type: 'date', width: 180 },
      ]),
      {
        title: '操作',
        key: 'action',
        width: 200,
        fixed: 'right' as const,
        render: (_: any, record: any, { handleEdit, handleDelete, handleTest }: any) => {
          const { renderButtonGroup, ButtonGroups } = require('../../utils/ButtonConfig');
          const buttonConfig = ButtonGroups.channelManagement({
            configure: () => handleEdit(record), // 通道管理统一使用配置按钮
            test: () => handleTest(record),
            delete: () => handleDelete(record),
          });
          return renderButtonGroup(buttonConfig, record);
        },
      },
    ],
    storageKey: 'channel-management-table',
    resizableColumns: true,
    saveColumnWidths: true,
  },
  form: {
    items: configManager.generateFormConfig([
      { name: 'name', label: '通道名称', type: 'input', rules: [{ required: true, message: '请输入通道名称' }] },
      { name: 'type', label: '通道类型', type: 'select', options: configManager.getChannelTypeOptions(), rules: [{ required: true, message: '请选择通道类型' }] },
      { name: 'vendor', label: '供应商', type: 'input', rules: [{ required: true, message: '请输入供应商' }] },
      { name: 'status', label: '状态', type: 'select', options: configManager.getStatusOptions(), rules: [{ required: true, message: '请选择状态' }] },
      { name: 'hasCostTag', label: '收费标签', type: 'switch', props: { checkedChildren: '收费', unCheckedChildren: '免费' } },
      { name: 'config', label: '配置', type: 'textarea', props: { rows: 3 } },
    ]),
    width: 800,
  },
};
// 通道类型定义 - 与 service 中的类型兼容
export interface Channel {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'wechat' | 'dingtalk';
  status: 'normal' | 'maintenance' | 'disabled';
  vendor: string;
  hasCostTag: boolean; // 是否收费标签
  // 费用相关字段
  costPerMessage?: number; // 单条消息费用
  monthlyBudget?: number; // 月度预算
  balanceAlertThreshold?: number; // 余额警报阈值
  balanceAlertEnabled?: boolean; // 余额警报开关
  config: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}
// 为了保持兼容性，导出旧的配置项
export const searchItems = channelConfig.search.items;
export const formItems = channelConfig.form.items;
// 搜索参数处理器
export const channelSearchParamProcessor = (values: any) => {
  let processed = configManager.processDateRangeParams(values, 'dateRange');
  processed = configManager.cleanEmptyParams(processed);
  return processed;
};
// 自定义操作配置
export const channelCustomActions = {
  test: async (record: any) => {
    console.log('测试通道', record);
    // 显示测试选项模态框
    const { message } = await import('antd');
    // 这里应该打开一个测试模态框，让用户选择测试类型
    // 由于这里无法直接使用React hooks，我们需要通过其他方式实现
    // 暂时显示一个简单的提示
    message.info(`准备测试通道: ${record.name}`);
    // 实际实现应该在组件中处理
    // 这里只是占位符
  },
};