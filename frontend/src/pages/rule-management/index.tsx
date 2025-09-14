import React from 'react';
import { Space, Tag, Switch } from 'antd';
import {
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
// import { useNavigate } from "react-router-dom"; // 暂时注释掉未使用的导入
import GenericPanelSearch from '../../components/generic/GenericPanelSearch';
import GenericPanelTable from '../../components/generic/GenericPanelTable';
import GenericModalForm from '../../components/generic/GenericModalForm';
import { searchItems, formItems, Rule } from './config';
import { useRuleList } from './hooks/useRuleList';
import { useRuleForm } from './hooks/useRuleForm';
const RuleManagement: React.FC = () => {
  // const navigate = useNavigate(); // 暂时注释掉未使用的变量
  // 使用自定义hooks
  const {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    handleCopy,
    handleStatusToggle,
    fetchData,
  } = useRuleList();
  const {
    formVisible,
    currentRule,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  } = useRuleForm(fetchData);
  // 表格按钮配置
  const tableButtons = [
    {
      key: 'refresh',
      icon: <ReloadOutlined />,
      onClick: () => fetchData(),
      text: '刷新',
    },
    {
      key: 'add',
      type: 'primary' as const,
      ghost: true,
      icon: <PlusOutlined />,
      onClick: () => handleAdd(),
      text: '新建',
    },
  ];
  // 表格列定义
  const columns = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string) => text || '-',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 250,
      render: (text: string) => text || '-',
    },
    {
      title: '消息类型',
      dataIndex: 'messageTypes',
      key: 'messageTypes',
      width: 150,
      render: (types: string[]) => (
        <Space size="small">
          {types.map(type => (
            <Tag key={type} color="blue">{type}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => {
        const priorityMap = {
          low: { color: 'default', text: '低' },
          medium: { color: 'blue', text: '中' },
          high: { color: 'orange', text: '高' },
          urgent: { color: 'red', text: '紧急' },
        };
        const config = priorityMap[priority as keyof typeof priorityMap] || { color: 'default', text: priority };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '发送通道',
      dataIndex: 'channels',
      key: 'channels',
      width: 150,
      render: (channels: string[]) => (
        <Space size="small">
          {channels.map(channel => (
            <Tag key={channel} color="green">{channel}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '命中次数',
      dataIndex: 'hitCount',
      key: 'hitCount',
      width: 100,
      render: (count: number) => <Tag color="purple">{count}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean, record: Rule) => (
        <Switch
          checked={isActive}
          onChange={(checked) => handleStatusToggle(record, checked)}
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (text: string) => {
        if (!text) return '-';
        try {
          const date = new Date(text);
          return date.toLocaleString();
        } catch (e) {
          return '-';
        }
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      fixed: 'right' as const,
      render: (_: React.ReactNode, record: Rule) => {
        const { renderButtonGroup, ButtonGroups } = require('../../utils/ButtonConfig');
        const buttonConfig = ButtonGroups.ruleManagement({
          edit: () => handleEdit(record),
          copy: () => handleCopy(record),
          delete: () => handleDelete(record),
        });
        return renderButtonGroup(buttonConfig, record);
      },
    },
  ];
  return (
    <>
      {/* 规则搜索面板 */}
      <GenericPanelSearch
        title="规则搜索"
        searchItems={searchItems}
        columns={3}
        onSearch={handleSearch}
        labelWidth={80}
      />
      {/* 规则列表面板 */}
      <GenericPanelTable
        title="规则管理"
        buttons={tableButtons}
        loading={loading}
        refreshData={fetchData}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        resizableColumns={true}
        saveColumnWidths={true}
        storageKey="rule-management-table"
        tableProps={{
          rowKey: (record) => record.id || Math.random().toString(),
          columns,
          dataSource: data,
          scroll: { x: 1400 },
          onChange: undefined,
        }}
        cardProps={{
          style: { marginTop: 16 },
        }}
      />
      {/* 规则表单模态框 */}
      <GenericModalForm
        title={currentRule ? '编辑规则' : '新建规则'}
        visible={formVisible}
        width={700}
        formItems={formItems}
        initialValues={currentRule || { isActive: true, priority: 'medium' }}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        okText={currentRule ? '保存' : '创建'}
        cancelText="取消"
        layout="horizontal"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
        validateMessages={{
          // eslint-disable-next-line no-template-curly-in-string
          required: '${label}不能为空',
          types: {
            // eslint-disable-next-line no-template-curly-in-string
            email: '${label}格式无效',
          },
          pattern: {
            // eslint-disable-next-line no-template-curly-in-string
            mismatch: '${label}格式不匹配',
          },
        }}
        modalProps={{
          classNames: {
            header: 'custom-modal-header',
            body: 'custom-modal-body',
            footer: 'custom-modal-footer',
          },
        }}
      />
    </>
  );
};
export default RuleManagement;