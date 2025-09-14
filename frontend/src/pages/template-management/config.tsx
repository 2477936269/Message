import { configManager } from '../../utils/ConfigManager';
import { Button, Space } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  EyeOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';

// 模板管理配置
export const templateConfig = {
  search: {
    items: configManager.generateSearchConfig([
      { name: 'templateName', label: '模板名称', type: 'input' },
      { name: 'templateType', label: '模板类型', type: 'select', options: configManager.getMessageTypeOptions() },
      { name: 'status', label: '状态', type: 'select', options: configManager.getStatusOptions() },
      { name: 'dateRange', label: '创建时间', type: 'dateRange' },
    ])
  },
  table: {
    columns: [
      ...configManager.generateTableColumns([
        { title: '模板名称', dataIndex: 'template_name', type: 'text', width: 200 },
        { title: '模板类型', dataIndex: 'template_type', type: 'tag', options: configManager.getMessageTypeOptions() },
        { title: '状态', dataIndex: 'template_status', type: 'status' },
        { title: '创建时间', dataIndex: 'created_time', type: 'date', width: 180 },
        { title: '更新时间', dataIndex: 'updated_time', type: 'date', width: 180 },
      ]),
      {
        title: '操作',
        key: 'action',
        width: 280,
        fixed: 'right' as const,
        render: (_: any, record: any) => {
          // 这里需要通过某种方式获取操作函数
          // 暂时使用全局变量或事件系统
          return (
            <Space size="small">
              <Button
                type="link"
                size="small"
                icon={<EyeOutlined />}
                onClick={() => {
                  // 触发自定义事件
                  window.dispatchEvent(new CustomEvent('template-preview', { detail: record }));
                }}
              >
                预览
              </Button>
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => {
                  // 触发编辑事件
                  window.dispatchEvent(new CustomEvent('template-edit', { detail: record }));
                }}
              >
                编辑
              </Button>
              <Button
                type="link"
                size="small"
                icon={<CopyOutlined />}
                onClick={() => {
                  // 触发复制事件
                  window.dispatchEvent(new CustomEvent('template-copy', { detail: record }));
                }}
              >
                复制
              </Button>
              <Button
                type="link"
                size="small"
                icon={<ExperimentOutlined />}
                onClick={() => {
                  // 触发测试事件
                  window.dispatchEvent(new CustomEvent('template-test', { detail: record }));
                }}
              >
                测试
              </Button>
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => {
                  // 触发删除事件
                  window.dispatchEvent(new CustomEvent('template-delete', { detail: record }));
                }}
              >
                删除
              </Button>
            </Space>
          );
        },
      },
    ],
    storageKey: 'template-management-table',
    resizableColumns: true,
    saveColumnWidths: true,
  },
  form: {
    items: configManager.generateFormConfig([
      { name: 'templateName', label: '模板名称', type: 'input', rules: [{ required: true, message: '请输入模板名称' }] },
      { name: 'templateType', label: '模板类型', type: 'select', options: configManager.getMessageTypeOptions(), rules: [{ required: true, message: '请选择模板类型' }] },
      { name: 'templateContent', label: '模板内容', type: 'textarea', props: { rows: 6 }, rules: [{ required: true, message: '请输入模板内容' }] },
      { name: 'templateStatus', label: '状态', type: 'select', options: configManager.getStatusOptions(), rules: [{ required: true, message: '请选择状态' }] },
      { name: 'description', label: '描述', type: 'textarea', props: { rows: 3 } },
    ]),
    width: 800,
  },
};

// 模板类型定义
export interface Template {
  id: string;
  template_name: string;
  template_type: string;
  template_content: string;
  template_status: string;
  description?: string;
  created_time: string;
  updated_time: string;
}

// 为了保持兼容性，导出旧的配置项
export const searchItems = templateConfig.search.items;
export const formItems = templateConfig.form.items;

// 搜索参数处理器
export const templateSearchParamProcessor = (values: any) => {
  let processed = configManager.processDateRangeParams(values, 'dateRange');
  processed = configManager.cleanEmptyParams(processed);
  return processed;
};

// 自定义操作配置
export const templateCustomActions = {
  copy: async (record: any, refresh: () => void) => {
    console.log('复制模板', record);
    // 这里调用复制API
    refresh();
  },
  test: async (record: any) => {
    console.log('测试模板', record);
    // 这里调用测试API
  },
  preview: async (record: any) => {
    console.log('预览模板', record);
    // 这里打开预览模态框
  },
};
