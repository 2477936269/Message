import React, { useState } from 'react';
import { Button, Modal, Tag, Select, Form, Input, Card, App } from 'antd';
import {
  PlusOutlined,
  ReloadOutlined
} from '@ant-design/icons';

import GenericPanelSearch from '../../components/generic/GenericPanelSearch';
import GenericPanelTable from '../../components/generic/GenericPanelTable';

import {
  channelSearchParamProcessor,
  searchItems
} from './config';
import { Channel } from '../../types/channel';
import { useChannelList } from './hooks/useChannelList';
import { useChannelForm } from './hooks/useChannelForm';
import EnhancedChannelForm from './components/EnhancedChannelForm';
import ApiService from '../../service/apiService';

const { Option } = Select;

const ChannelManagement: React.FC = () => {
  const { message } = App.useApp();

  // 使用自定义hooks
  const {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    fetchData,
  } = useChannelList();

  const {
    handleSubmit,
  } = useChannelForm(fetchData);

  // 增强表单状态
  const [enhancedFormVisible, setEnhancedFormVisible] = useState(false);
  const [currentChannelForEnhanced, setCurrentChannelForEnhanced] = useState<Channel | null>(null);

  // 自定义供应商管理状态
  const [customVendors, setCustomVendors] = useState<string[]>([]);
  const [addVendorModalVisible, setAddVendorModalVisible] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');

  // 测试功能状态
  const [testModalVisible, setTestModalVisible] = useState(false);
  const [selectedChannelForTest, setSelectedChannelForTest] = useState<Channel | null>(null);
  const [testType, setTestType] = useState<'connection' | 'template' | 'full'>('connection');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);



  // 预设供应商列表
  const presetVendors = ['阿里云', '腾讯云', '腾讯', '钉钉', '自建', 'SendGrid', '华为云', '网易云'];

  // 处理编辑按钮点击 - 使用增强表单
  const handleEnhancedEdit = (record: Channel) => {
    setCurrentChannelForEnhanced(record);
    setEnhancedFormVisible(true);
  };

  // 处理新建按钮点击 - 使用增强表单
  const handleEnhancedAdd = () => {
    setCurrentChannelForEnhanced(null);
    setEnhancedFormVisible(true);
  };

  // 处理增强表单提交
  const handleEnhancedSubmit = async (values: any) => {
    try {
      if (currentChannelForEnhanced) {
        // 更新通道
        await handleSubmit({
          ...values,
          id: currentChannelForEnhanced.id
        });
      } else {
        // 创建通道
        await handleSubmit(values);

        // 如果是新建收费通道，自动同步到通道费用管理
        if (values.hasCostTag) {
          try {
            // 等待通道创建完成，然后同步到费用管理
            setTimeout(async () => {
              try {
                // 这里可以添加同步逻辑，比如调用费用管理的API
                console.log('自动同步收费通道到费用管理:', values);
                // 可以在这里添加具体的同步逻辑
              } catch (syncError) {
                console.error('同步到费用管理失败:', syncError);
              }
            }, 1000);
          } catch (syncError) {
            console.error('同步到费用管理失败:', syncError);
          }
        }
      }
      return true;
    } catch (error: any) {
      message.error(`操作失败: ${error.message || '未知错误'}`);
      return false;
    }
  };

  // 关闭增强表单
  const handleEnhancedCancel = () => {
    setEnhancedFormVisible(false);
    setCurrentChannelForEnhanced(null);
  };

  // 处理测试按钮点击
  const handleTestChannel = (record: Channel) => {
    setSelectedChannelForTest(record);
    setTestModalVisible(true);
    setTestResult(null);
  };

  // 执行通道测试
  const executeTest = async () => {
    if (!selectedChannelForTest) return;

    setTestLoading(true);
    try {
      const response = await ApiService.post(`/api/channel/${selectedChannelForTest.id}/test/${testType}`);
      if (response.code === 200) {
        setTestResult(response.data);
        message.success('测试完成');
      } else {
        message.error(response.message || '测试失败');
      }
    } catch (error: any) {
      message.error(`测试失败: ${error.message || '未知错误'}`);
    } finally {
      setTestLoading(false);
    }
  };

  // 关闭测试模态框
  const handleTestModalClose = () => {
    setTestModalVisible(false);
    setSelectedChannelForTest(null);
    setTestResult(null);
  };

  // 处理搜索
  const handleSearchSubmit = (values: any) => {
    const processedValues = channelSearchParamProcessor(values);
    handleSearch(processedValues);
  };



  // 处理添加新供应商
  const handleAddVendor = () => {
    try {
      console.log('处理添加新供应商, 当前输入:', newVendorName);
      if (newVendorName.trim()) {
        const vendorName = newVendorName.trim();
        console.log('供应商名称:', vendorName);
        console.log('预设供应商:', presetVendors);
        console.log('自定义供应商:', customVendors);

        // 简化逻辑：直接添加，不检查重复
        console.log('添加新供应商到列表');
        const updatedVendors = [...customVendors, vendorName];
        setCustomVendors(updatedVendors);
        console.log('更新后的自定义供应商:', updatedVendors);

        setNewVendorName('');
        setAddVendorModalVisible(false);

        // 显示成功消息
        message.success(`供应商 "${vendorName}" 添加成功！`);
      } else {
        console.log('供应商名称为空，不添加');
        message.warning('请输入供应商名称');
      }
    } catch (error: any) {
      console.error('添加供应商时发生错误:', error);
      message.error(`添加供应商失败: ${error.message || '未知错误'}`);
    }
  };

  // 表格按钮配置
  const tableButtonsConfig = [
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
      onClick: () => handleEnhancedAdd(),
      text: '新建通道',
    },

  ];

  // 表格列定义
  const columns = [
    {
      title: '通道名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: '通道类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => {
        const typeMap = {
          email: { text: '邮件', color: 'blue' },
          sms: { text: '短信', color: 'green' },
          wechat: { text: '微信', color: 'green' },
          wecom: { text: '企业微信', color: 'green' },
          dingtalk: { text: '钉钉', color: 'blue' }
        };
        const config = typeMap[type as keyof typeof typeMap] || { text: type, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '供应商',
      dataIndex: 'vendor',
      key: 'vendor',
      width: 120,
      render: (text: string) => text || '-',
    },
    {
      title: '收费标签',
      dataIndex: 'hasCostTag',
      key: 'hasCostTag',
      width: 100,
      render: (hasCostTag: boolean) => (
        <Tag color={hasCostTag ? 'green' : 'default'}>
          {hasCostTag ? '收费' : '免费'}
        </Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap = {
          normal: { text: '正常', color: 'success' },
          maintenance: { text: '维护中', color: 'warning' },
          disabled: { text: '禁用', color: 'error' }
        };
        const config = statusMap[status as keyof typeof statusMap] || { text: status, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: React.ReactNode, record: Channel) => {
        const { renderButtonGroup, ButtonGroups } = require('../../utils/ButtonConfig');

        const buttonConfig = ButtonGroups.channelManagement({
          edit: () => handleEnhancedEdit(record),
          test: () => handleTestChannel(record),
          delete: () => handleDelete(record),
        });

        return renderButtonGroup(buttonConfig, record);
      },
    }
  ];

  return (
    <>
      {/* 通道搜索面板 */}
      <GenericPanelSearch
        title="通道搜索"
        searchItems={searchItems}
        columns={3}
        onSearch={handleSearchSubmit}
        labelWidth={80}
      />

      {/* 通道列表面板 */}
      <GenericPanelTable
        title="通道列表"
        buttons={tableButtonsConfig}
        loading={loading}
        refreshData={fetchData}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        resizableColumns={true}
        saveColumnWidths={true}
        storageKey="channel-management-table"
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

      {/* 增强表单弹窗 */}
      <EnhancedChannelForm
        visible={enhancedFormVisible}
        channel={currentChannelForEnhanced}
        onCancel={handleEnhancedCancel}
        onSubmit={handleEnhancedSubmit}
      />

      {/* 添加新供应商弹窗 */}
      <Modal
        title="添加新供应商"
        open={addVendorModalVisible}
        onCancel={() => {
          setAddVendorModalVisible(false);
          setNewVendorName('');
        }}
        onOk={handleAddVendor}
        okText="添加"
        cancelText="取消"
      >
        <div style={{ padding: '16px 0' }}>
          <Form.Item label="供应商名称" style={{ marginBottom: 0 }}>
            <Input
              value={newVendorName}
              onChange={(e) => {
                console.log('输入变化:', e.target.value);
                setNewVendorName(e.target.value);
              }}
              placeholder="请输入供应商名称"
              onPressEnter={handleAddVendor}
            />
          </Form.Item>
        </div>
      </Modal>



      {/* 通道测试弹窗 */}
      <Modal
        title={`通道测试 - ${selectedChannelForTest?.name || ''}`}
        open={testModalVisible}
        onCancel={handleTestModalClose}
        footer={null}
        width={800}
        destroyOnHidden
      >
        {selectedChannelForTest && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <h4>选择测试类型</h4>
              <Select
                value={testType}
                onChange={setTestType}
                style={{ width: 200 }}
              >
                <Option value="connection">连接测试</Option>
                <Option value="template">模板测试</Option>
                <Option value="full">完整流程测试</Option>
              </Select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <Button
                type="primary"
                onClick={executeTest}
                loading={testLoading}
              >
                执行测试
              </Button>
            </div>

            {testResult && (
              <div>
                <h4>测试结果</h4>
                <Card size="small">
                  <pre style={{ fontSize: '12px', overflow: 'auto' }}>
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </Card>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};

export default ChannelManagement;

