import React from 'react';
import { Space } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { TablePaginationConfig } from 'antd/es/table';
import GenericPanelSearch from './generic/GenericPanelSearch';
import GenericPanelTable from './generic/GenericPanelTable';
import GenericModalForm from './generic/GenericModalForm';
// 表格按钮配置接口
export interface TableButtonConfig {
  key: string;
  text?: string;
  icon?: React.ReactNode;
  type?: 'default' | 'primary' | 'dashed' | 'link' | 'text';
  ghost?: boolean;
  danger?: boolean;
  onClick: (selectedRows: any[], refreshData: () => void) => void;
  disabled?: boolean | ((selectedRows: any[]) => boolean);
  hidden?: boolean | ((selectedRows: any[]) => boolean);
}
// 搜索配置接口
export interface SearchConfig {
  items: any[];
  columns?: number;
  title?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  labelWidth?: number | string;
}
// 表格配置接口
export interface TableConfig {
  columns: any[];
  buttons?: TableButtonConfig[];
  storageKey?: string;
  title?: string;
  showSelection?: boolean;
  resizableColumns?: boolean;
  saveColumnWidths?: boolean;
}
// 表单配置接口
export interface FormConfig {
  items: any[];
  width?: number;
  title?: string;
  layout?: 'horizontal' | 'vertical' | 'inline';
  labelCol?: any;
  wrapperCol?: any;
}
// 表单Hook接口
export interface FormHookReturn<T> {
  formVisible: boolean;
  currentItem: T | null;
  handleAdd: () => void;
  handleEdit: (record: T) => void;
  handleCancel: () => void;
  handleSubmit: (values: any) => Promise<void>;
}
// 列表Hook接口
export interface ListHookReturn<T, _Q> {
  data: T[];
  loading: boolean;
  pagination: TablePaginationConfig;
  handleSearch: (values: any) => void;
  handlePaginationChange: (pagination: TablePaginationConfig) => void;
  handleDelete: (record: T & { id: string }) => Promise<void>;
  fetchData: () => Promise<void>;
}
// 通用管理页面属性接口
export interface GenericManagementPageProps<T, Q> {
  title: string;
  searchConfig: SearchConfig;
  tableConfig: TableConfig;
  formConfig: FormConfig;
  listHook: ListHookReturn<T, Q>;
  formHook: FormHookReturn<T>;
  customComponents?: {
    [key: string]: React.ComponentType<any>;
  };
  extraButtons?: React.ReactNode[];
  onRefresh?: () => void;
  onAdd?: () => void;
}
export const GenericManagementPage = <T, Q>({
  title,
  searchConfig,
  tableConfig,
  formConfig,
  listHook,
  formHook,
  customComponents = {},
  extraButtons = [],
  onRefresh,
  onAdd
}: GenericManagementPageProps<T, Q>) => {
  const {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    fetchData,
  } = listHook;
  const {
    formVisible,
    currentItem,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  } = formHook;
  // 默认按钮配置
  const defaultButtons: TableButtonConfig[] = [
    {
      key: 'refresh',
      icon: <ReloadOutlined />,
      onClick: () => {
        if (onRefresh) {
          onRefresh();
        } else {
          fetchData();
        }
      },
      text: '刷新',
    },
    {
      key: 'add',
      type: 'primary',
      ghost: true,
      icon: <PlusOutlined />,
      onClick: () => {
        if (onAdd) {
          onAdd();
        } else {
          handleAdd();
        }
      },
      text: '新建',
    },
  ];
  // 合并自定义按钮和默认按钮
  const allButtons = [...(tableConfig.buttons || defaultButtons)] as TableButtonConfig[];
  return (
    <>
      {/* 搜索面板 */}
      <GenericPanelSearch
        title={searchConfig.title || `${title}搜索`}
        searchItems={searchConfig.items}
        columns={searchConfig.columns || 3}
        onSearch={handleSearch}
        collapsible={searchConfig.collapsible !== false}
        defaultCollapsed={searchConfig.defaultCollapsed !== false}
        labelWidth={searchConfig.labelWidth || 100}
      />
      {/* 表格面板 */}
      <GenericPanelTable
        title={tableConfig.title || `${title}列表`}
        buttons={allButtons}
        loading={loading}
        refreshData={fetchData}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        showSelection={tableConfig.showSelection}
        resizableColumns={tableConfig.resizableColumns}
        saveColumnWidths={tableConfig.saveColumnWidths}
        storageKey={tableConfig.storageKey}
        extra={extraButtons.length > 0 ? (
          <Space>
            {extraButtons}
          </Space>
        ) : undefined}
        tableProps={{
          rowKey: (record: any) => record.id || record.template_id || record.rule_id || Math.random().toString(),
          columns: tableConfig.columns,
          dataSource: data as readonly object[],
          scroll: { x: 1200 },
          onChange: undefined,
        }}
        cardProps={{
          style: { marginTop: 16 },
        }}
      />
      {/* 表单模态框 */}
      <GenericModalForm
        title={formConfig.title || (currentItem ? `编辑${title}` : `新建${title}`)}
        visible={formVisible}
        width={formConfig.width || 700}
        formItems={formConfig.items}
        initialValues={currentItem || {}}
        onCancel={handleCancel}
        onSubmit={async (values: any) => {
          await handleSubmit(values);
          return true;
        }}
        okText={currentItem ? '保存' : '创建'}
        cancelText="取消"
        layout={(formConfig.layout === 'inline' ? 'horizontal' : formConfig.layout) || 'horizontal'}
        labelCol={formConfig.labelCol || { span: 6 }}
        wrapperCol={formConfig.wrapperCol || { span: 16 }}
        validateMessages={{
          required: '${label}不能为空',
          types: {
            email: '${label}格式无效',
          },
          pattern: {
            mismatch: '${label}格式不正确',
          },
        }}
      />
      {/* 渲染自定义组件 */}
      {Object.entries(customComponents).map(([key, Component]) => (
        <Component key={key} />
      ))}
    </>
  );
};