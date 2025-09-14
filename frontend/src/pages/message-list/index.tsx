import React from 'react';
import { Space, Tag } from 'antd';
import {
  PlusOutlined,
  ReloadOutlined,
  CalendarOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import GenericPanelSearch from '../../components/generic/GenericPanelSearch';
import GenericPanelTable from '../../components/generic/GenericPanelTable';
import GenericModalForm from '../../components/generic/GenericModalForm';
import { searchItems, formItems, Message } from './config';
import { renderMessageType, renderPriority, renderStatus, formatDate } from './utils';
import { useMessageList } from './hooks/useMessageList';
import { useMessageForm } from './hooks/useMessageForm';
import MessageDetailModal from './MessageDetailModal';

const MessageList: React.FC = () => {
  const _navigate = useNavigate();
  // 消息详情模态框状态
  const [detailVisible, setDetailVisible] = React.useState(false);
  const [currentDetailMessage, setCurrentDetailMessage] = React.useState<Message | null>(null);
  // 使用自定义hooks
  const {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    fetchData,
  } = useMessageList();
  const {
    formVisible,
    currentMessage,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  } = useMessageForm(fetchData);
  // 查看消息详情
  const handleViewDetail = (record: Message) => {
    setCurrentDetailMessage(record);
    setDetailVisible(true);
  };
  // 关闭详情模态框
  const handleDetailCancel = () => {
    setDetailVisible(false);
    setCurrentDetailMessage(null);
  };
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
      title: '消息标题',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      render: (text: string) => text || '-',
    },
    {
      title: '消息类型',
      dataIndex: 'messageType',
      key: 'messageType',
      width: 100,
      render: (type: string) => {
        const config = renderMessageType(type);
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => {
        const config = renderPriority(priority);
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '发送状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const config = renderStatus(status);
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
            <Tag key={channel} color="blue">{channel}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '目标受众',
      dataIndex: 'targetAudience',
      key: 'targetAudience',
      width: 120,
      render: (audience: string[]) => (
        <Space size="small">
          {audience.map(item => (
            <Tag key={item} color="green">{item}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '发送时间',
      dataIndex: 'sendTime',
      key: 'sendTime',
      width: 170,
      render: (text: string, record: Message) => {
        if (!text) return '-';
        if (record.sendType === 'immediate') {
          return <Tag color="green">立即发送</Tag>;
        } else if (record.sendType === 'scheduled') {
          return formatDate(text);
        } else if (record.sendType === 'custom' && record.customTimeRange) {
          return (
            <div>
              <div>开始: {formatDate(record.customTimeRange.startTime)}</div>
              <div>结束: {formatDate(record.customTimeRange.endTime)}</div>
            </div>
          );
        }
        return formatDate(text);
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (text: string) => formatDate(text),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: React.ReactNode, record: Message) => {
        const { renderButtonGroup, ButtonGroups } = require('../../utils/ButtonConfig');
        const buttonConfig = ButtonGroups.messageManagement({
          view: () => handleViewDetail(record),
          edit: () => handleEdit(record),
          delete: () => handleDelete(record),
        });
        return renderButtonGroup(buttonConfig, record);
      },
    },
  ];
  return (
    <>
      {/* 消息搜索面板 */}
      <GenericPanelSearch
        title="消息搜索"
        searchItems={searchItems}
        columns={3}
        onSearch={handleSearch}
        labelWidth={80}
      />
      {/* 消息列表面板 */}
      <GenericPanelTable
        title="消息列表"
        buttons={tableButtons}
        loading={loading}
        refreshData={fetchData}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        resizableColumns={true}
        saveColumnWidths={true}
        storageKey="message-list-table"
        tableProps={{
          rowKey: (record) => record.id || Math.random().toString(),
          columns,
          dataSource: data,
          scroll: { x: 1200 },
          onChange: undefined,
        }}
        cardProps={{
          style: { marginTop: 16 },
        }}
      />
      {/* 消息表单模态框 */}
      <GenericModalForm
        title={currentMessage ? '编辑消息' : '新建消息'}
        visible={formVisible}
        width={900}
        formItems={formItems}
        initialValues={currentMessage || {}}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        okText={currentMessage ? '保存' : '创建'}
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
        customComponents={{

        }}
      />
      {/* 消息详情模态框 */}
      <MessageDetailModal
        visible={detailVisible}
        message={currentDetailMessage}
        onCancel={handleDetailCancel}
      />
    </>
  );
};
export default MessageList;