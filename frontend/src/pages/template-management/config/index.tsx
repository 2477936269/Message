import { SearchItemConfig } from '../../../components/generic/GenericPanelSearch';
import { FormItemConfig } from '../../../components/generic/GenericModalForm';
// 移除未使用的Button导入

// 搜索项配置
export const searchItems: SearchItemConfig[] = [
  {
    name: 'templateNameContains',
    label: '模板名称',
    type: 'input',
    props: { placeholder: '模板名称包含内容' },
  },
  {
    name: 'templateType',
    label: '模板类型',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'wechat', label: '微信' },
      { value: 'sms', label: '短信' },
      { value: 'wecom', label: '企业微信' },
      { value: 'dingtalk', label: '钉钉' },
    ],
    props: { placeholder: '请选择模板类型' },
  },
  {
    name: 'applicableScenario',
    label: '适用场景',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'order_notification', label: '订单通知' },
      { value: 'verification_code', label: '验证码发送' },
      { value: 'activity_promotion', label: '活动推广' },
      { value: 'system_alert', label: '系统告警' },
      { value: 'meeting_reminder', label: '会议提醒' },
      { value: 'approval_notification', label: '审批通知' },
      { value: 'other', label: '其他' },
    ],
    props: { placeholder: '请选择适用场景' },
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    options: [
      { value: '', label: '全部' },
      { value: 'enabled', label: '启用' },
      { value: 'disabled', label: '禁用' },
      { value: 'draft', label: '草稿' },
    ],
    props: { placeholder: '请选择状态' },
  },
];

// 表单配置
export const formItems: FormItemConfig[] = [
  {
    name: 'template_name',
    label: '模板名称',
    type: 'input',
    rules: [
      { required: true, message: '请输入模板名称' },
      { max: 100, message: '模板名称不能超过100个字符' },
    ],
    props: {
      placeholder: '请输入模板名称',
    },
  },
  {
    name: 'template_type',
    label: '模板类型',
    type: 'select',
    rules: [{ required: true, message: '请选择模板类型' }],
    props: { placeholder: '请选择模板类型' },
    options: [
      { value: 'wechat', label: '微信' },
      { value: 'sms', label: '短信' },
      { value: 'wecom', label: '企业微信' },
      { value: 'dingtalk', label: '钉钉' },
    ],
  },
  {
    name: 'applicable_scenario',
    label: '适用场景',
    type: 'select',
    rules: [{ required: true, message: '请选择适用场景' }],
    props: { placeholder: '请选择适用场景' },
    options: [
      { value: 'order_notification', label: '订单通知' },
      { value: 'verification_code', label: '验证码发送' },
      { value: 'activity_promotion', label: '活动推广' },
      { value: 'system_alert', label: '系统告警' },
      { value: 'meeting_reminder', label: '会议提醒' },
      { value: 'approval_notification', label: '审批通知' },
      { value: 'other', label: '其他' },
    ],
  },
  {
    name: 'template_title',
    label: '模板标题',
    type: 'input',
    rules: [
      { max: 100, message: '模板标题不能超过100个字符' },
    ],
    props: {
      placeholder: '请输入模板标题（微信、企业微信、钉钉模板需要）',
    },
  },
  {
    name: 'template_content',
    label: '模板内容',
    type: 'textarea',
    rules: [
      { required: true, message: '请输入模板内容' },
      { max: 2000, message: '模板内容不能超过2000个字符' },
    ],
    props: {
      placeholder: '请输入模板内容，支持变量替换，如：{{变量名}} 或 ${变量名}',
      rows: 6,
    },
  },
  {
    name: 'template_url',
    label: '跳转链接',
    type: 'input',
    props: {
      placeholder: '请输入跳转链接（可选）',
    },
  },

  {
    name: 'template_status',
    label: '状态',
    type: 'select',
    rules: [{ required: true, message: '请选择状态' }],
    props: { placeholder: '请选择状态' },
    options: [
      { value: 'enabled', label: '启用' },
      { value: 'disabled', label: '禁用' },
      { value: 'draft', label: '草稿' },
    ],
  },

];

// 模板配置对象
export const templateConfig = {
  search: {
    items: searchItems,
  },
  table: {
    columns: [
      {
        title: '模板名称',
        dataIndex: 'template_name',
        key: 'template_name',
        width: 180,
        ellipsis: true,
      },
      {
        title: '模板类型',
        dataIndex: 'template_type',
        key: 'template_type',
        width: 100,
        render: (text: string) => {
          const typeMap: Record<string, string> = {
            wechat: '微信',
            sms: '短信',
            wecom: '企业微信',
            dingtalk: '钉钉',
          };
          return typeMap[text] || text;
        },
      },
      {
        title: '适用场景',
        dataIndex: 'applicable_scenario',
        key: 'applicable_scenario',
        width: 120,
        ellipsis: true,
        render: (text: string) => {
          const scenarioMap: Record<string, string> = {
            order_notification: '订单通知',
            verification_code: '验证码发送',
            activity_promotion: '活动推广',
            system_alert: '系统告警',
            meeting_reminder: '会议提醒',
            approval_notification: '审批通知',
            other: '其他',
          };
          return scenarioMap[text] || text;
        },
      },
      {
        title: '状态',
        dataIndex: 'template_status',
        key: 'template_status',
        width: 80,
        render: (text: string) => {
          const statusMap: Record<string, string> = {
            enabled: '启用',
            disabled: '禁用',
            draft: '草稿',
          };
          return statusMap[text] || text;
        },
      },

      {
        title: '创建时间',
        dataIndex: 'created_time',
        key: 'created_time',
        width: 150,
        render: (text: string) => {
          if (!text) return '-';
          return new Date(text).toLocaleString('zh-CN');
        },
      },
      {
        title: '更新时间',
        dataIndex: 'updated_time',
        key: 'updated_time',
        width: 150,
        render: (text: string) => {
          if (!text) return '-';
          return new Date(text).toLocaleString('zh-CN');
        },
      },
      {
        title: '版本',
        dataIndex: 'version',
        key: 'version',
        width: 80,
        render: (text: number) => {
          return text || '1.0';
        },
      },
      {
        title: '操作',
        key: 'action',
        width: 280,
        fixed: 'right' as const,
        render: (_: any, record: any) => {
          const { renderButtonGroup, ButtonGroups } = require('../../../utils/ButtonConfig');

          const buttonConfig = ButtonGroups.templateManagement({
            preview: () => {
              window.dispatchEvent(new CustomEvent('template-preview', { detail: record }));
            },
            edit: () => {
              window.dispatchEvent(new CustomEvent('template-edit', { detail: record }));
            },
            copy: () => {
              window.dispatchEvent(new CustomEvent('template-copy', { detail: record }));
            },
            test: () => {
              window.dispatchEvent(new CustomEvent('template-test', { detail: record }));
            },
            delete: () => {
              window.dispatchEvent(new CustomEvent('template-delete', { detail: record }));
            },
          });

          return renderButtonGroup(buttonConfig, record);
        },
      },
    ],
    storageKey: 'template-management-table',
    resizableColumns: true,
    saveColumnWidths: true,
    scroll: { x: 1200 },
  },
  form: {
    items: formItems,
    width: 800,
  },
};

// 搜索参数处理器
export const templateSearchParamProcessor = (values: any) => {
  const processed = { ...values };
  // 清理空值
  Object.keys(processed).forEach(key => {
    if (processed[key] === '' || processed[key] === null || processed[key] === undefined) {
      delete processed[key];
    }
  });

  // 处理搜索参数名称映射
  if (processed.templateNameContains) {
    processed.template_name = processed.templateNameContains;
    delete processed.templateNameContains;
  }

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
