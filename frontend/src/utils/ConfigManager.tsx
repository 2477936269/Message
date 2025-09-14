import React from 'react';
import { Tag } from 'antd';

// 搜索字段配置接口
export interface SearchFieldConfig {
  name: string;
  label: string;
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'inputNumber';
  options?: Array<{ value: string | number; label: string; color?: string }>;
  props?: any;
  colSpan?: number;
}

// 表格列配置接口
export interface TableColumnConfig {
  title: string;
  dataIndex: string;
  type?: 'text' | 'tag' | 'status' | 'date' | 'action' | 'number';
  options?: Array<{ value: string; label: string; color?: string }>;
  width?: number;
  render?: (value: any, record: any) => React.ReactNode;
}

// 表单字段配置接口
export interface FormFieldConfig {
  name: string;
  label: string;
  type: 'input' | 'select' | 'textarea' | 'date' | 'number' | 'switch' | 'checkbox' | 'radio';
  options?: Array<{ value: string | number; label: string }>;
  props?: any;
  rules?: any[];
  colSpan?: number;
}

// 状态映射配置
const STATUS_MAP = {
  enabled: { color: 'green', text: '启用' },
  disabled: { color: 'red', text: '禁用' },
  pending: { color: 'orange', text: '待处理' },
  active: { color: 'green', text: '活跃' },
  inactive: { color: 'gray', text: '非活跃' },
  success: { color: 'green', text: '成功' },
  failed: { color: 'red', text: '失败' },
  processing: { color: 'blue', text: '处理中' },
  timeout: { color: 'orange', text: '超时' },
};

export class ConfigManager {
  private static instance: ConfigManager;
  private configs: Map<string, any> = new Map();

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  // 注册模块配置
  registerModule<T>(moduleName: string, config: T): void {
    this.configs.set(moduleName, config);
  }

  // 获取模块配置
  getModuleConfig<T>(moduleName: string): T | undefined {
    return this.configs.get(moduleName);
  }

  // 生成通用搜索配置
  generateSearchConfig(fields: SearchFieldConfig[]) {
    return fields.map(field => ({
      name: field.name,
      label: field.label,
      type: field.type,
      options: field.options,
      props: {
        placeholder: `请输入${field.label}`,
        ...field.props
      },
      colSpan: field.colSpan
    }));
  }

  // 生成通用表格列配置
  generateTableColumns(columns: TableColumnConfig[]) {
    return columns.map(col => {
      const baseColumn = {
        title: col.title,
        dataIndex: col.dataIndex,
        key: col.dataIndex,
        width: col.width || 150,
      };

      // 如果有自定义render函数，优先使用
      if (col.render) {
        return {
          ...baseColumn,
          render: col.render
        };
      }

      switch (col.type) {
        case 'tag':
          return {
            ...baseColumn,
            render: (value: string) => {
              const option = col.options?.find(opt => opt.value === value);
              return option ? (
                <Tag color={option.color || 'blue'}>{option.label}</Tag>
              ) : value;
            }
          };
        case 'status':
          return {
            ...baseColumn,
            render: (value: string) => {
              const status = STATUS_MAP[value as keyof typeof STATUS_MAP];
              return status ? (
                <Tag color={status.color}>{status.text}</Tag>
              ) : value;
            }
          };
        case 'date':
          return {
            ...baseColumn,
            render: (value: string) => {
              if (!value) return '-';
              return new Date(value).toLocaleString('zh-CN');
            }
          };
        case 'number':
          return {
            ...baseColumn,
            render: (value: number) => {
              if (value === null || value === undefined) return '-';
              return value.toLocaleString('zh-CN');
            }
          };
        default:
          return baseColumn;
      }
    });
  }

  // 生成通用表单配置
  generateFormConfig(fields: FormFieldConfig[]) {
    return fields.map(field => ({
      name: field.name,
      label: field.label,
      type: field.type,
      options: field.options,
      props: {
        placeholder: `请输入${field.label}`,
        ...field.props
      },
      rules: field.rules || [],
      colSpan: field.colSpan
    }));
  }

  // 处理日期范围参数
  processDateRangeParams(values: any, dateRangeField: string = 'dateRange') {
    const processed = { ...values };

    if (values[dateRangeField] && Array.isArray(values[dateRangeField]) && values[dateRangeField].length === 2) {
      const [start, end] = values[dateRangeField];
      if (start && end) {
        processed.startTime = start.format('YYYY-MM-DD');
        processed.endTime = end.format('YYYY-MM-DD');
      }
      delete processed[dateRangeField];
    }

    return processed;
  }

  // 清理空值参数
  cleanEmptyParams(values: any) {
    const processed = { ...values };
    Object.keys(processed).forEach(key => {
      if (processed[key] === '' || processed[key] === null || processed[key] === undefined) {
        delete processed[key];
      }
    });
    return processed;
  }

  // 生成标准操作列
  generateActionColumn(actions: Array<{
    key: string;
    text: string;
    type?: 'primary' | 'default' | 'dashed' | 'link' | 'text';
    danger?: boolean;
    icon?: React.ReactNode;
  }>) {
    return {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: any) => {
        return actions.map(action => ({
          key: action.key,
          text: action.text,
          type: action.type || 'link',
          danger: action.danger,
          icon: action.icon,
          onClick: () => {
            // 这里需要根据具体实现来处理
            console.log(`执行操作: ${action.key}`, record);
          }
        }));
      }
    };
  }

  // 获取状态选项
  getStatusOptions() {
    return [
      { value: 'enabled', label: '启用', color: 'green' },
      { value: 'disabled', label: '禁用', color: 'red' },
      { value: 'pending', label: '待处理', color: 'orange' },
    ];
  }

  // 获取优先级选项
  getPriorityOptions() {
    return [
      { value: 'urgent', label: '紧急', color: 'red' },
      { value: 'high', label: '高', color: 'orange' },
      { value: 'normal', label: '普通', color: 'blue' },
      { value: 'low', label: '低', color: 'gray' },
    ];
  }

  // 获取消息类型选项
  getMessageTypeOptions() {
    return [
      { value: 'notification', label: '通知' },
      { value: 'alert', label: '告警' },
      { value: 'reminder', label: '提醒' },
      { value: 'system', label: '系统' },
    ];
  }

  // 获取通道类型选项
  getChannelTypeOptions() {
    return [
      { value: 'sms', label: '短信' },
      { value: 'email', label: '邮件' },
      { value: 'wechat', label: '微信' },
      { value: 'dingtalk', label: '钉钉' },
      { value: 'webhook', label: 'Webhook' },
    ];
  }
}

export const configManager = ConfigManager.getInstance();
