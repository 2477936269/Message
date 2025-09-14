import { message } from '../../utils/message';
import React, { useState } from 'react';
import { Modal, Card, Form, Input, Button, Space, Select, Tag } from 'antd';
import { ExperimentOutlined } from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;

interface TemplateTestProps {
  visible: boolean;
  template?: any;
  onCancel: () => void;
}

const TemplateTest: React.FC<TemplateTestProps> = ({
  visible,
  template,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  if (!template) return null;

  const handleTest = async (values: any) => {
    setLoading(true);
    try {
      // 模拟测试请求
      const response = await fetch('/api/templates/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId: template.id,
          variables: values.variables,
          channelType: values.channelType,
        }),
      });

      const result = await response.json();

      if (result.code === 200) {
        setTestResult(result.data);
        message.success('测试成功');
      } else {
        message.error(result.message || '测试失败');
      }
    } catch (error) {
      console.error('测试失败:', error);
      message.error('测试失败');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    form.resetFields();
    setTestResult(null);
  };

  return (
    <Modal
      title="模板测试"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 测试表单 */}
          <div>
            <h4>测试参数</h4>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleTest}
              initialValues={{
                channelType: template.contents?.[0]?.channelType || 'wechat',
              }}
            >
              <Form.Item
                label="通道类型"
                name="channelType"
                rules={[{ required: true, message: '请选择通道类型' }]}
              >
                <Select placeholder="选择通道类型">
                  {template.contents?.map((content: any, index: number) => (
                    <Option key={index} value={content.channelType}>
                      {content.channelType}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {template.variables && template.variables.length > 0 && (
                <Form.Item label="变量值">
                  {template.variables.map((variable: any, index: number) => (
                    <Form.Item
                      key={index}
                      label={variable.variableName}
                      name={['variables', variable.variableName]}
                      rules={[
                        {
                          required: variable.isRequired,
                          message: `${variable.variableName} 是必填项`,
                        },
                      ]}
                    >
                      <Input
                        placeholder={`请输入 ${variable.variableName}${variable.defaultValue ? ` (默认值: ${variable.defaultValue})` : ''}`}
                      />
                    </Form.Item>
                  ))}
                </Form.Item>
              )}

              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading}>
                    开始测试
                  </Button>
                  <Button onClick={resetForm}>重置</Button>
                </Space>
              </Form.Item>
            </Form>
          </div>

          {/* 测试结果 */}
          {testResult && (
            <div>
              <h4>测试结果</h4>
              <Card size="small">
                <Space direction="vertical" size="small">
                  <div>
                    <strong>状态：</strong>
                    <Tag color={testResult.success ? 'green' : 'red'}>
                      {testResult.success ? '成功' : '失败'}
                    </Tag>
                  </div>
                  {testResult.message && (
                    <div>
                      <strong>消息：</strong>
                      <span>{testResult.message}</span>
                    </div>
                  )}
                  {testResult.content && (
                    <div>
                      <strong>渲染内容：</strong>
                      <div style={{
                        background: '#f5f5f5',
                        padding: '8px',
                        borderRadius: '4px',
                        whiteSpace: 'pre-wrap'
                      }}>
                        {testResult.content}
                      </div>
                    </div>
                  )}
                  {testResult.error && (
                    <div>
                      <strong>错误信息：</strong>
                      <div style={{
                        background: '#fff2f0',
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid #ffccc7'
                      }}>
                        {testResult.error}
                      </div>
                    </div>
                  )}
                </Space>
              </Card>
            </div>
          )}
        </Space>
      </Card>
    </Modal>
  );
};

export default TemplateTest;

