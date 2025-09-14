import React, { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  Card,
  Space,
  Row,
  Col,
  Tag,
  message,
  Tabs,
  Alert,
  Descriptions,
} from 'antd';
import { SendOutlined, UserOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { ChannelConfigService } from '../../../service/channelConfigService';
import { ChannelConfig, ChannelType, TestResult } from '../../../types/channelConfig';
const {  } = Input;
const { Option } = Select;

interface Variable {
  name: string;
  type: string;
  desc: string;
}
interface EnhancedTemplateTestModalProps {
  visible: boolean;
  template: any;
  onCancel: () => void;
  onTest: (testData: any) => void;
}
const EnhancedTemplateTestModal: React.FC<EnhancedTemplateTestModalProps> = ({
  visible,
  template,
  onCancel,
  onTest,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [previewContent, setPreviewContent] = useState<string>('');
  const [channelConfigs, setChannelConfigs] = useState<ChannelConfig[]>([]);
  const [selectedChannelConfig, setSelectedChannelConfig] = useState<ChannelConfig | null>(null);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [configLoading, setConfigLoading] = useState(false);
  // 测试接收人选项
  const testReceivers = [
    { value: 'test_user_001', label: '测试用户001 (13800138001)' },
    { value: 'test_user_002', label: '测试用户002 (13800138002)' },
    { value: 'test_user_003', label: '测试用户003 (13800138003)' },
    { value: 'admin', label: '管理员 (admin@company.com)' },
  ];
  // 根据变量类型生成测试值
  const generateTestValue = (variable: Variable): string => {
    if (!variable || !variable.name) {
      return '测试值';
    }
    switch (variable.type) {
      case 'string':
        return `测试${variable.name}`;
      case 'number':
        return '123';
      case 'date':
        return '2024-01-15';
      case 'datetime':
        return '2024-01-15 10:30:00';
      case 'boolean':
        return 'true';
      default:
        return `测试${variable.name}`;
    }
  };
  // 获取通道配置列表
  const fetchChannelConfigs = async () => {
    if (!template?.template_type) return;
    setConfigLoading(true);
    try {
      const result = await ChannelConfigService.getChannelConfigs({
        pageNum: 1,
        pageSize: 100,
        channelType: template.template_type as ChannelType,
      });
      setChannelConfigs(result.list);
      // 自动选择第一个启用的配置
      const enabledConfig = result.list.find(config => config.status === 'enabled');
      if (enabledConfig) {
        setSelectedChannelConfig(enabledConfig);
        // 设置表单的通道配置ID
        form.setFieldValue('channelConfigId', enabledConfig.id);
      }
    } catch (error) {
      console.error('获取通道配置失败:', error);
      message.error('获取通道配置失败');
    } finally {
      setConfigLoading(false);
    }
  };
  // 初始化表单
  useEffect(() => {
    if (visible && template) {
      const initialValues: any = {
        receiver: 'test_user_001',
        channelConfigId: '',
      };
      // 为变量生成测试值
      if (template.template_variables && Array.isArray(template.template_variables)) {
        template.template_variables.forEach((variable: Variable) => {
          if (variable && variable.name) {
            initialValues[`var_${variable.name}`] = generateTestValue(variable);
          }
        });
      }
      form.setFieldsValue(initialValues);
      updatePreview(initialValues);
      fetchChannelConfigs();
    } else {
      // 重置状态
      setSelectedChannelConfig(null);
      setChannelConfigs([]);
      setTestResults([]);
      setPreviewContent('');
    }
  }, [visible, template, form]);
  // 更新预览内容
  const updatePreview = (values: any) => {
    if (!template) return;
    let content = '';
    if (template.template_content) {
      // 根据模板类型获取内容
      if (template.template_type === 'wechat') {
        content = template.template_content.content || '';
      } else if (template.template_type === 'sms') {
        content = template.template_content.content || '';
      } else if (template.template_type === 'wecom') {
        content = template.template_content.description || '';
      } else if (template.template_type === 'dingtalk') {
        content = template.template_content.content || '';
      }
    }
    // 替换变量
    if (template.template_variables && values && Array.isArray(template.template_variables)) {
      template.template_variables.forEach((variable: Variable) => {
        if (variable && variable.name) {
          const varValue = values[`var_${variable.name}`] || '';
          const varPattern = new RegExp(`\\{\\{${variable.name}\\}\\}|\\$\\{${variable.name}\\}|\\{${variable.name}\\}`, 'g');
          content = content.replace(varPattern, varValue);
        }
      });
    }
    setPreviewContent(content);
  };
  // 处理表单值变化
  const handleFormChange = (changedValues: any, allValues: any) => {
    updatePreview(allValues);
    // 处理通道配置选择
    if (changedValues.channelConfigId && channelConfigs.length > 0) {
      const selectedConfig = channelConfigs.find(config => config.id === changedValues.channelConfigId);
      setSelectedChannelConfig(selectedConfig || null);
    }
  };
  // 处理测试发送
  const handleTestSend = async () => {
    try {
      const values = await form.validateFields();
      if (!selectedChannelConfig) {
        message.error('请选择通道配置');
        return;
      }
      setLoading(true);
      const testData = {
        templateId: template.template_id,
        channelConfigId: selectedChannelConfig.id,
        receiver: values.receiver,
        variables: {} as Record<string, any>,
        channelType: template.template_type,
      };
      // 构建变量数据
      if (template.template_variables && values && Array.isArray(template.template_variables)) {
        template.template_variables.forEach((variable: Variable) => {
          if (variable && variable.name) {
            testData.variables[variable.name] = values[`var_${variable.name}`] || '';
          }
        });
      }
      // 模拟测试结果
      const mockTestResult: TestResult = {
        success: Math.random() > 0.3, // 70%成功率
        message: Math.random() > 0.3 ? '发送成功' : '发送失败：网络超时',
        data: {
          messageId: `msg_${Date.now()}`,
          sendTime: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
        channelConfigId: selectedChannelConfig.id,
        templateId: template.template_id,
      };
      setTestResults(prev => [...prev, mockTestResult]);
      await onTest(testData);
      message.success('测试发送完成');
    } catch (error) {
      console.error('测试发送失败:', error);
      message.error('测试发送失败');
    } finally {
      setLoading(false);
    }
  };
  // 渲染通道配置选择
  const renderChannelConfigSelection = () => (
    <Card title="通道配置选择" size="small">
      <Form.Item
        name="channelConfigId"
        label="选择通道配置"
        rules={[{ required: true, message: '请选择通道配置' }]}
      >
        <Select
          placeholder="请选择通道配置"
          loading={configLoading}
          onChange={(value) => {
            const selectedConfig = channelConfigs.find(config => config.id === value);
            setSelectedChannelConfig(selectedConfig || null);
          }}
        >
          {channelConfigs.map(config => (
            <Option key={config.id} value={config.id}>
              <Space>
                <span>{config.configName || '未命名'}</span>
                <Tag color={config.status === 'enabled' ? 'green' : 'red'}>
                  {config.status === 'enabled' ? '启用' : '禁用'}
                </Tag>
                <Tag color="blue">{config.supplier || '未知'}</Tag>
              </Space>
            </Option>
          ))}
        </Select>
      </Form.Item>
      {selectedChannelConfig && (
        <Alert
          message="配置详情"
          description={
            <Descriptions size="small" column={2}>
              <Descriptions.Item label="配置名称">{selectedChannelConfig.configName || '未命名'}</Descriptions.Item>
              <Descriptions.Item label="供应商">{selectedChannelConfig.supplier || '未知'}</Descriptions.Item>
              <Descriptions.Item label="接口地址">
                {selectedChannelConfig.apiConfig?.url || '未配置'}
              </Descriptions.Item>
              <Descriptions.Item label="请求方法">
                {selectedChannelConfig.apiConfig?.method || '未配置'}
              </Descriptions.Item>
              <Descriptions.Item label="参数数量">
                {selectedChannelConfig.params?.length || 0}个
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={selectedChannelConfig.status === 'enabled' ? 'green' : 'red'}>
                  {selectedChannelConfig.status === 'enabled' ? '启用' : '禁用'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          }
          type="info"
          showIcon
          style={{ marginTop: 16 }}
        />
      )}
    </Card>
  );
  // 渲染变量输入表单
  const renderVariableForm = () => {
    if (!template?.template_variables || !Array.isArray(template.template_variables) || template.template_variables.length === 0) {
      return (
        <Card title="变量设置" size="small">
          <div style={{ textAlign: 'center', color: '#999' }}>
            该模板没有定义变量
          </div>
        </Card>
      );
    }
    return (
      <Card title="变量设置" size="small">
        <Row gutter={16}>
          {template.template_variables
            .filter((variable: Variable) => variable && variable.name)
            .map((variable: Variable, index: number) => (
              <Col span={12} key={index}>
                <Form.Item
                  name={`var_${variable.name}`}
                  label={
                    <Space>
                      <span>{variable.name || '未命名变量'}</span>
                      <Tag>{variable.type || 'string'}</Tag>
                    </Space>
                  }
                  rules={[{ required: true, message: `请输入${variable.name || '变量'}` }]}
                >
                  <Input placeholder={`请输入${variable.desc || variable.name || '变量'}`} />
                </Form.Item>
              </Col>
            ))}
        </Row>
      </Card>
    );
  };
  // 渲染预览内容
  const renderPreview = () => {
    if (!template) return null;
    const getPreviewTitle = () => {
      switch (template.template_type) {
        case 'wechat':
          return '微信模板预览';
        case 'sms':
          return '短信模板预览';
        case 'wecom':
          return '企业微信模板预览';
        case 'dingtalk':
          return '钉钉模板预览';
        default:
          return '模板预览';
      }
    };
    return (
      <Card title={getPreviewTitle()} size="small">
        <div style={{
          backgroundColor: '#f5f5f5',
          padding: 12,
          borderRadius: 4,
          fontFamily: template.template_type === 'sms' ? 'monospace' : 'inherit'
        }}>
          {previewContent || '预览内容将在这里显示'}
        </div>
      </Card>
    );
  };
  // 渲染测试结果
  const renderTestResults = () => {
    if (testResults.length === 0) return null;
    return (
      <Card title="测试结果" size="small">
        <div style={{ maxHeight: 300, overflowY: 'auto' }}>
          {testResults.map((result, index) => (
            <div key={index} style={{
              padding: 12,
              marginBottom: 8,
              border: '1px solid #f0f0f0',
              borderRadius: 4,
              backgroundColor: result.success ? '#f6ffed' : '#fff2f0'
            }}>
              <Space>
                {result.success ? (
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                ) : (
                  <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                )}
                <span style={{ fontWeight: 'bold' }}>
                  {result.success ? '发送成功' : '发送失败'}
                </span>
                <Tag color={result.success ? 'green' : 'red'}>
                  {new Date(result.timestamp).toLocaleString()}
                </Tag>
              </Space>
              <div style={{ marginTop: 8, color: '#666' }}>
                {result.message}
              </div>
              {result.data && result.data.messageId && (
                <div style={{ marginTop: 4, fontSize: 12, color: '#999' }}>
                  消息ID: {result.data.messageId}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    );
  };
  return (
    <Modal
      title={`增强测试发送 - ${template?.template_name}`}
      open={visible}
      onCancel={onCancel}
      width={1000}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          取消
        </Button>,
        <Button
          key="test"
          type="primary"
          icon={<SendOutlined />}
          loading={loading}
          onClick={handleTestSend}
          disabled={!selectedChannelConfig}
        >
          发送测试
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        onValuesChange={handleFormChange}
      >
        <Tabs defaultActiveKey="config" items={[
  {
    key: 'config',
    label: '通道配置',
    children: renderChannelConfigSelection()
  },
  {
    key: 'receiver',
    label: '接收人设置',
    children: (
              <Card title='接收人设置' size='small'>
                <Form.Item
                  name='receiver'
                  label='测试接收人'
                  rules={[{ required: true, message: '请选择测试接收人' }]}
                >
                  <Select placeholder='请选择测试接收人'>
                    {testReceivers.map(receiver => (
                      <Option key={receiver.value} value={receiver.value}>
                        <Space>
                          <UserOutlined />
                          {receiver.label}
                        </Space>
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Card>
            )
  },
  {
    key: 'variables',
    label: '变量设置',
    children: renderVariableForm()
  },
  {
    key: 'preview',
    label: '内容预览',
    children: renderPreview()
  },
  {
    key: 'results',
    label: '测试结果',
    children: renderTestResults()
  }
]} />
      </Form>
    </Modal>
  );
};
export default EnhancedTemplateTestModal;