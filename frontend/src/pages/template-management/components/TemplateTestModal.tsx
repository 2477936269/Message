import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  Card,
  Space,
  message,
  Row,
  Col,
  Tag,
  Divider,
} from 'antd';
import { SendOutlined, UserOutlined } from '@ant-design/icons';

const {  } = Input;
const { Option } = Select;

interface TemplateTestModalProps {
  visible: boolean;
  template: any;
  onCancel: () => void;
  onTest: (testData: any) => void;
}

interface Variable {
  name: string;
  type: string;
  desc: string;
}

const TemplateTestModal: React.FC<TemplateTestModalProps> = ({
  visible,
  template,
  onCancel,
  onTest,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [previewContent, setPreviewContent] = useState<string>('');

  // 测试接收人选项
  const testReceivers = [
    { value: 'test_user_001', label: '测试用户001 (13800138001)' },
    { value: 'test_user_002', label: '测试用户002 (13800138002)' },
    { value: 'test_user_003', label: '测试用户003 (13800138003)' },
    { value: 'admin', label: '管理员 (admin@company.com)' },
  ];

  // 根据变量类型生成测试值
  const generateTestValue = (variable: Variable): string => {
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

  // 更新预览内容
  const updatePreview = useCallback((values: any) => {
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
    if (template.template_variables) {
      template.template_variables.forEach((variable: Variable) => {
        const varValue = values[`var_${variable.name}`] || '';
        const varPattern = new RegExp(`\\{\\{${variable.name}\\}\\}|\\$\\{${variable.name}\\}|\\{${variable.name}\\}`, 'g');
        content = content.replace(varPattern, varValue);
      });
    }

    setPreviewContent(content);
  }, [template]);

  // 初始化表单
  useEffect(() => {
    if (visible && template) {
      const initialValues: any = {
        receiver: 'test_user_001',
      };

      // 为变量生成测试值
      if (template.template_variables) {
        template.template_variables.forEach((variable: Variable) => {
          initialValues[`var_${variable.name}`] = generateTestValue(variable);
        });
      }

      form.setFieldsValue(initialValues);
      updatePreview(initialValues);
    }
  }, [visible, template, form, updatePreview]);

  // 处理表单值变化
  const handleFormChange = (changedValues: any, allValues: any) => {
    updatePreview(allValues);
  };

  // 处理测试发送
  const handleTestSend = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const testData = {
        templateId: template.template_id,
        receiver: values.receiver,
        variables: {} as Record<string, any>,
      };

      // 构建变量数据
      if (template.template_variables) {
        template.template_variables.forEach((variable: Variable) => {
          testData.variables[variable.name] = values[`var_${variable.name}`];
        });
      }

      await onTest(testData);
      message.success('测试发送成功');
      onCancel();
    } catch (error) {
      console.error('测试发送失败:', error);
      message.error('测试发送失败');
    } finally {
      setLoading(false);
    }
  };

  // 渲染变量输入表单
  const renderVariableForm = () => {
    if (!template?.template_variables || template.template_variables.length === 0) {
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
          {template.template_variables.map((variable: Variable, index: number) => (
            <Col span={12} key={index}>
              <Form.Item
                name={`var_${variable.name}`}
                label={
                  <Space>
                    <span>{variable.name}</span>
                    <Tag>{variable.type}</Tag>
                  </Space>
                }
                rules={[{ required: true, message: `请输入${variable.name}` }]}
              >
                <Input placeholder={`请输入${variable.desc || variable.name}`} />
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

  return (
    <Modal
      title={`测试发送 - ${template?.template_name}`}
      open={visible}
      onCancel={onCancel}
      width={800}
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
        <Card title="接收人设置" size="small">
          <Form.Item
            name="receiver"
            label="测试接收人"
            rules={[{ required: true, message: '请选择测试接收人' }]}
          >
            <Select placeholder="请选择测试接收人">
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

        <Divider />

        {renderVariableForm()}

        <Divider />

        {renderPreview()}
      </Form>
    </Modal>
  );
};

export default TemplateTestModal;

