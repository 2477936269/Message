import React from 'react';
import {
  EditOutlined,
  SettingOutlined,
  CopyOutlined,
  DeleteOutlined,
  EyeOutlined,
  ExperimentOutlined,
  ReloadOutlined,
  PlusOutlined,
  DownloadOutlined,
  UploadOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { Button, Space } from 'antd';

// 按钮类型定义
export type ButtonType = 'primary' | 'default' | 'dashed' | 'link' | 'text';
export type ButtonSize = 'large' | 'middle' | 'small';

// 按钮配置接口
export interface ButtonConfig {
  key: string;
  text: string;
  icon?: React.ReactNode;
  type?: ButtonType;
  size?: ButtonSize;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  ghost?: boolean;
  onClick: (record?: any) => void;
  tooltip?: string;
  permission?: string; // 权限控制
}

// 标准按钮配置
export const StandardButtons = {
  // 基础操作
  edit: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'edit',
    text: '编辑',
    icon: React.createElement(EditOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '编辑基本信息'
  }),

  configure: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'configure',
    text: '配置',
    icon: React.createElement(SettingOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '配置系统参数'
  }),

  settings: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'settings',
    text: '设置',
    icon: React.createElement(SettingOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '高级设置'
  }),

  // 查看操作
  view: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'view',
    text: '查看',
    icon: React.createElement(EyeOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '查看详情'
  }),

  preview: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'preview',
    text: '预览',
    icon: React.createElement(EyeOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '预览效果'
  }),

  // 复制操作
  copy: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'copy',
    text: '复制',
    icon: React.createElement(CopyOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '复制记录'
  }),

  // 测试操作
  test: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'test',
    text: '测试',
    icon: React.createElement(ExperimentOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '测试功能'
  }),

  // 删除操作
  delete: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'delete',
    text: '删除',
    icon: React.createElement(DeleteOutlined),
    type: 'link',
    size: 'small',
    danger: true,
    onClick,
    tooltip: '删除记录'
  }),

  // 状态操作
  start: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'start',
    text: '启动',
    icon: React.createElement(PlayCircleOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '启动服务'
  }),

  pause: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'pause',
    text: '暂停',
    icon: React.createElement(PauseCircleOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '暂停服务'
  }),

  stop: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'stop',
    text: '停止',
    icon: React.createElement(StopOutlined),
    type: 'link',
    size: 'small',
    danger: true,
    onClick,
    tooltip: '停止服务'
  }),

  // 导入导出
  import: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'import',
    text: '导入',
    icon: React.createElement(UploadOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '导入数据'
  }),

  export: (onClick: (record: any) => void): ButtonConfig => ({
    key: 'export',
    text: '导出',
    icon: React.createElement(DownloadOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '导出数据'
  }),

  // 刷新操作
  refresh: (onClick: () => void): ButtonConfig => ({
    key: 'refresh',
    text: '刷新',
    icon: React.createElement(ReloadOutlined),
    type: 'link',
    size: 'small',
    onClick,
    tooltip: '刷新数据'
  }),

  // 新建操作
  add: (onClick: () => void): ButtonConfig => ({
    key: 'add',
    text: '新建',
    icon: React.createElement(PlusOutlined),
    type: 'primary',
    ghost: true,
    onClick,
    tooltip: '新建记录'
  }),
};

// 按钮组配置
export interface ButtonGroupConfig {
  buttons: ButtonConfig[];
  maxVisible?: number; // 最大可见按钮数，超出显示更多菜单
  showTooltip?: boolean; // 是否显示工具提示
}

// 渲染按钮组
export const renderButtonGroup = (
  config: ButtonGroupConfig,
  record?: any
): React.ReactNode => {
  const { buttons, maxVisible = 5, showTooltip = true } = config;

  const visibleButtons = buttons.slice(0, maxVisible);
  const hiddenButtons = buttons.slice(maxVisible);

  return (
    <Space size="small">
      {visibleButtons.map((buttonConfig) => (
        <Button
          key={buttonConfig.key}
          type={buttonConfig.type}
          size={buttonConfig.size}
          danger={buttonConfig.danger}
          disabled={buttonConfig.disabled}
          loading={buttonConfig.loading}
          ghost={buttonConfig.ghost}
          icon={buttonConfig.icon}
          onClick={() => buttonConfig.onClick(record)}
          title={showTooltip ? buttonConfig.tooltip : undefined}
        >
          {buttonConfig.text}
        </Button>
      ))}

      {hiddenButtons.length > 0 && (
        <Button
          type="link"
          size="small"
          onClick={() => {
            // 显示更多菜单的逻辑
            console.log('更多操作:', hiddenButtons);
          }}
        >
          更多
        </Button>
      )}
    </Space>
  );
};

// 预定义的按钮组
export const ButtonGroups = {
  // 基础CRUD操作
  basicCRUD: (handlers: {
    edit?: (record: any) => void;
    delete?: (record: any) => void;
  }): ButtonGroupConfig => ({
    buttons: [
      ...(handlers.edit ? [StandardButtons.edit(handlers.edit)] : []),
      ...(handlers.delete ? [StandardButtons.delete(handlers.delete)] : []),
    ]
  }),

  // 模板管理操作
  templateManagement: (handlers: {
    edit?: (record: any) => void;
    preview?: (record: any) => void;
    copy?: (record: any) => void;
    test?: (record: any) => void;
    delete?: (record: any) => void;
  }): ButtonGroupConfig => ({
    buttons: [
      ...(handlers.preview ? [StandardButtons.preview(handlers.preview)] : []),
      ...(handlers.edit ? [StandardButtons.edit(handlers.edit)] : []),
      ...(handlers.copy ? [StandardButtons.copy(handlers.copy)] : []),
      ...(handlers.test ? [StandardButtons.test(handlers.test)] : []),
      ...(handlers.delete ? [StandardButtons.delete(handlers.delete)] : []),
    ]
  }),

  // 通道管理操作
  channelManagement: (handlers: {
    edit?: (record: any) => void;
    test?: (record: any) => void;
    delete?: (record: any) => void;
  }): ButtonGroupConfig => ({
    buttons: [
      ...(handlers.edit ? [StandardButtons.edit(handlers.edit)] : []),
      ...(handlers.test ? [StandardButtons.test(handlers.test)] : []),
      ...(handlers.delete ? [StandardButtons.delete(handlers.delete)] : []),
    ]
  }),

  // 规则管理操作
  ruleManagement: (handlers: {
    edit?: (record: any) => void;
    copy?: (record: any) => void;
    delete?: (record: any) => void;
  }): ButtonGroupConfig => ({
    buttons: [
      ...(handlers.edit ? [StandardButtons.edit(handlers.edit)] : []),
      ...(handlers.copy ? [StandardButtons.copy(handlers.copy)] : []),
      ...(handlers.delete ? [StandardButtons.delete(handlers.delete)] : []),
    ]
  }),

  // 消息管理操作
  messageManagement: (handlers: {
    view?: (record: any) => void;
    edit?: (record: any) => void;
    delete?: (record: any) => void;
  }): ButtonGroupConfig => ({
    buttons: [
      ...(handlers.view ? [StandardButtons.view(handlers.view)] : []),
      ...(handlers.edit ? [StandardButtons.edit(handlers.edit)] : []),
      ...(handlers.delete ? [StandardButtons.delete(handlers.delete)] : []),
    ]
  }),

  // 队列管理操作
  queueManagement: (handlers: {
    configure?: (record: any) => void;
    start?: (record: any) => void;
    pause?: (record: any) => void;
    stop?: (record: any) => void;
  }): ButtonGroupConfig => ({
    buttons: [
      ...(handlers.configure ? [StandardButtons.configure(handlers.configure)] : []),
      ...(handlers.start ? [StandardButtons.start(handlers.start)] : []),
      ...(handlers.pause ? [StandardButtons.pause(handlers.pause)] : []),
      ...(handlers.stop ? [StandardButtons.stop(handlers.stop)] : []),
    ]
  }),
};

export default {
  StandardButtons,
  ButtonGroups,
  renderButtonGroup,
};





