import { message } from '../../../utils/message';
import React, { useState } from 'react';
import { Card, Form, Input, Select, Button, Space, Alert, Typography, Divider } from 'antd';
import { SendOutlined, CheckCircleOutlined, CloseCircleOutlined, LoadingOutlined } from '@ant-design/icons';
import { wechatMessageTypes } from '../utils/wechatConfigTemplate';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface WeChatTestPanelProps {
  config: any;
  onClose: () => void;
}

const WeChatTestPanel: React.FC<WeChatTestPanelProps> = ({ config, onClose }) => {
  const [form] = Form.useForm();
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [messageType, setMessageType] = useState('text');

  // 测试连接
  const testConnection = async () => {
    setTestLoading(true);
    try {
      const response = await fetch('/api/channels/wechat/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      setTestResult({
        type: 'connection',
        success: result.code === 200,
        data: result.data,
        message: result.message
      });
    } catch (error) {
      setTestResult({
        type: 'connection',
        success: false,
        data: null,
        message: '连接测试失败：' + (error as Error).message
      });
    } finally {
      setTestLoading(false);
    }
  };

  // 发送测试消息
  const sendTestMessage = async (values: any) => {
    setTestLoading(true);
    try {
      const response = await fetch('/api/channels/wechat/send-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config,
          messageType: values.messageType,
          content: values.content,
          userIds: values.userIds.split(',').map((id: string) => id.trim())
        }),
      });

      const result = await response.json();
      setTestResult({
        type: 'message',
        success: result.code === 200,
        data: result.data,
        message: result.message
      });
    } catch (error) {
      setTestResult({
        type: 'message',
        success: false,
        data: null,
        message: '消息发送失败：' + (error as Error).message
      });
    } finally {
      setTestLoading(false);
    }
  };

  // 获取消息类型示例
  const getMessageExample = (type: string) => {
    const messageType = wechatMessageTypes[type as keyof typeof wechatMessageTypes];
    if (messageType && messageType.example) {
      return JSON.stringify(messageType.example, null, 2);
    }
    return '';
  };

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3}>企业微信通道测试</Title>

      {/* 配置信息展示 */}
      <Card title="当前配置" size="small" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>企业ID：</Text>
            <Text code>{config.corpId || '未配置'}</Text>
          </div>
          <div>
            <Text strong>应用ID：</Text>
            <Text code>{config.agentId || '未配置'}</Text>
          </div>
          <div>
            <Text strong>支持的消息类型：</Text>
            <Text code>{config.supportedMessageTypes?.join(', ') || '未配置'}</Text>
          </div>
        </Space>
      </Card>

      {/* 连接测试 */}
      <Card title="连接测试" size="small" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Text>测试与企业微信服务器的连接状态</Text>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            onClick={testConnection}
            loading={testLoading}
          >
            测试连接
          </Button>

          {testResult && testResult.type === 'connection' && (
            <Alert
              message={testResult.success ? '连接成功' : '连接失败'}
              description={testResult.message}
              type={testResult.success ? 'success' : 'error'}
              showIcon
              icon={testResult.success ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
            />
          )}
        </Space>
      </Card>

      <Divider />

      {/* 消息发送测试 */}
      <Card title="消息发送测试" size="small">
        <Form form={form} onFinish={sendTestMessage} layout="vertical">
          <Form.Item
            name="messageType"
            label="消息类型"
            rules={[{ required: true, message: '请选择消息类型' }]}
            initialValue="text"
          >
            <Select
              placeholder="请选择消息类型"
              onChange={(value) => setMessageType(value)}
            >
              {Object.entries(wechatMessageTypes).map(([key, value]) => (
                <Option key={key} value={key}>
                  {value.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="userIds"
            label="接收用户ID"
            rules={[{ required: true, message: '请输入接收用户ID' }]}
            extra="多个用户用逗号分隔，如：zhangsan,lisi"
          >
            <Input placeholder="请输入用户ID，多个用户用逗号分隔" />
          </Form.Item>

          <Form.Item
            name="content"
            label="消息内容"
            rules={[{ required: true, message: '请输入消息内容' }]}
            extra={
              <div>
                <Text>消息格式说明：</Text>
                <pre style={{
                  background: '#f5f5f5',
                  padding: '8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  marginTop: '8px'
                }}>
                  {getMessageExample(messageType)}
                </pre>
              </div>
            }
          >
            <TextArea
              rows={4}
              placeholder="请输入消息内容（JSON格式）"
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                icon={<SendOutlined />}
                htmlType="submit"
                loading={testLoading}
              >
                发送测试消息
              </Button>
              <Button onClick={onClose}>
                关闭
              </Button>
            </Space>
          </Form.Item>
        </Form>

        {testResult && testResult.type === 'message' && (
          <Alert
            message={testResult.success ? '消息发送成功' : '消息发送失败'}
            description={
              <div>
                <div>{testResult.message}</div>
                {testResult.success && testResult.data?.msgId && (
                  <div style={{ marginTop: '8px' }}>
                    <Text strong>消息ID：</Text>
                    <Text code>{testResult.data.msgId}</Text>
                  </div>
                )}
              </div>
            }
            type={testResult.success ? 'success' : 'error'}
            showIcon
            icon={testResult.success ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
          />
        )}
      </Card>

      {/* 使用说明 */}
      <Card title="使用说明" size="small" style={{ marginTop: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>1. 连接测试：</Text>
            <Text>验证企业微信配置是否正确，能否获取访问令牌</Text>
          </div>
          <div>
            <Text strong>2. 消息发送测试：</Text>
            <Text>测试实际发送消息功能，验证消息能否正常发送到指定用户</Text>
          </div>
          <div>
            <Text strong>3. 用户ID说明：</Text>
            <Text>输入企业微信用户的UserID，多个用户用逗号分隔</Text>
          </div>
          <div>
            <Text strong>4. 消息格式：</Text>
            <Text>根据选择的消息类型，按照对应的JSON格式填写消息内容</Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default WeChatTestPanel;

