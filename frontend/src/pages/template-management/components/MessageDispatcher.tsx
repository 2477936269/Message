import { message } from '../../../utils/message';
// MessageDispatcher.tsx - 消息分发引擎
// 统一的消息发送接口，支持多渠道消息分发

import React, { useState } from 'react';
import { Card, Button, Space, Tag, Row, Col, Typography, Modal, Form, Input, Select } from 'antd';
import { SendOutlined, LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

// 消息接口
interface Message {
  id: string;
  channelType: string;
  content: Record<string, any>;
  receiver: {
    id: string;
    name: string;
    contactInfo: Record<string, any>;
  };
  templateId: string;
  metadata: Record<string, any>;
  priority: 'high' | 'medium' | 'low';
}

// 发送结果接口
interface SendResult {
  messageId: string;
  channelType: string;
  success: boolean;
  error?: string;
  responseTime: number;
  timestamp: string;
}

// 分发状态接口
interface DispatchStatus {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  results: SendResult[];
}

// 消息分发引擎属性
interface MessageDispatcherProps {
  messages: Message[];
  onDispatchComplete?: (status: DispatchStatus) => void;
  onCancel?: () => void;
}

// 渠道发送器配置
const channelSenders = {
  wechat: {
    name: '微信',
    icon: '💬',
    send: async (message: Message): Promise<SendResult> => {
      const startTime = Date.now();

      try {
        // 模拟微信发送API调用
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

        // 模拟成功率95%
        const success = Math.random() > 0.05;

        if (!success) {
          throw new Error('微信发送失败：网络超时');
        }

        return {
          messageId: message.id,
          channelType: 'wechat',
          success: true,
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        return {
          messageId: message.id,
          channelType: 'wechat',
          success: false,
          error: error instanceof Error ? error.message : '未知错误',
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      }
    },
  },

  sms: {
    name: '短信',
    icon: '📱',
    send: async (message: Message): Promise<SendResult> => {
      const startTime = Date.now();

      try {
        // 模拟短信发送API调用
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

        // 模拟成功率98%
        const success = Math.random() > 0.02;

        if (!success) {
          throw new Error('短信发送失败：运营商限制');
        }

        return {
          messageId: message.id,
          channelType: 'sms',
          success: true,
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        return {
          messageId: message.id,
          channelType: 'sms',
          success: false,
          error: error instanceof Error ? error.message : '未知错误',
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      }
    },
  },

  wecom: {
    name: '企业微信',
    icon: '🏢',
    send: async (message: Message): Promise<SendResult> => {
      const startTime = Date.now();

      try {
        // 模拟企业微信发送API调用
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1500));

        // 模拟成功率97%
        const success = Math.random() > 0.03;

        if (!success) {
          throw new Error('企业微信发送失败：用户不在线');
        }

        return {
          messageId: message.id,
          channelType: 'wecom',
          success: true,
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        return {
          messageId: message.id,
          channelType: 'wecom',
          success: false,
          error: error instanceof Error ? error.message : '未知错误',
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      }
    },
  },

  dingtalk: {
    name: '钉钉',
    icon: '🔔',
    send: async (message: Message): Promise<SendResult> => {
      const startTime = Date.now();

      try {
        // 模拟钉钉发送API调用
        await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 1200));

        // 模拟成功率96%
        const success = Math.random() > 0.04;

        if (!success) {
          throw new Error('钉钉发送失败：群组不存在');
        }

        return {
          messageId: message.id,
          channelType: 'dingtalk',
          success: true,
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        return {
          messageId: message.id,
          channelType: 'dingtalk',
          success: false,
          error: error instanceof Error ? error.message : '未知错误',
          responseTime: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };
      }
    },
  },
};

// 消息分发引擎组件
const MessageDispatcher: React.FC<MessageDispatcherProps> = ({
  messages,
  onDispatchComplete,
  onCancel,
}) => {
  const [dispatchStatus, setDispatchStatus] = useState<DispatchStatus>({
    total: messages.length,
    sent: 0,
    failed: 0,
    pending: messages.length,
    results: [],
  });
  const [isDispatching, setIsDispatching] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // 执行消息分发
  const handleDispatch = async () => {
    setIsDispatching(true);

    const results: SendResult[] = [];
    let sent = 0;
    let failed = 0;

    // 按优先级排序消息
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const sortedMessages = [...messages].sort((a, b) =>
      priorityOrder[b.priority] - priorityOrder[a.priority]
    );

    // 并发发送消息（限制并发数）
    const concurrencyLimit = 3;
    const chunks = [];
    for (let i = 0; i < sortedMessages.length; i += concurrencyLimit) {
      chunks.push(sortedMessages.slice(i, i + concurrencyLimit));
    }

    for (const chunk of chunks) {
      const chunkPromises = chunk.map(async (message) => {
        const sender = channelSenders[message.channelType as keyof typeof channelSenders];
        if (!sender) {
          const result: SendResult = {
            messageId: message.id,
            channelType: message.channelType,
            success: false,
            error: `不支持的渠道类型: ${message.channelType}`,
            responseTime: 0,
            timestamp: new Date().toISOString(),
          };
          return result;
        }

        return await sender.send(message);
      });

      const chunkResults = await Promise.all(chunkPromises);

      // 更新状态
      chunkResults.forEach(result => {
        results.push(result);
        if (result.success) {
          sent++;
        } else {
          failed++;
        }
      });

      setDispatchStatus(prev => ({
        ...prev,
        sent,
        failed,
        pending: messages.length - sent - failed,
        results,
      }));

      // 添加延迟，避免过快发送
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    setIsDispatching(false);

    if (onDispatchComplete) {
      onDispatchComplete({
        total: messages.length,
        sent,
        failed,
        pending: 0,
        results,
      });
    }

    message.success(`消息分发完成！成功: ${sent}, 失败: ${failed}`);
  };

  // 获取成功率
  const getSuccessRate = () => {
    if (dispatchStatus.total === 0) return 0;
    return Math.round((dispatchStatus.sent / dispatchStatus.total) * 100);
  };

  // 获取平均响应时间
  const getAverageResponseTime = () => {
    if (dispatchStatus.results.length === 0) return 0;
    const totalTime = dispatchStatus.results.reduce((sum, result) => sum + result.responseTime, 0);
    return Math.round(totalTime / dispatchStatus.results.length);
  };

  return (
    <Card title="消息分发引擎" extra={<SendOutlined />}>
      <Space direction="vertical" style={{ width: '100%' }}>
        {/* 分发概览 */}
        <Card size="small">
          <Row gutter={16}>
            <Col span={6}>
              <Text strong>总消息数:</Text>
              <br />
              <Tag color="blue">{dispatchStatus.total}</Tag>
            </Col>
            <Col span={6}>
              <Text strong>已发送:</Text>
              <br />
              <Tag color="green">{dispatchStatus.sent}</Tag>
            </Col>
            <Col span={6}>
              <Text strong>发送失败:</Text>
              <br />
              <Tag color="red">{dispatchStatus.failed}</Tag>
            </Col>
            <Col span={6}>
              <Text strong>待发送:</Text>
              <br />
              <Tag color="orange">{dispatchStatus.pending}</Tag>
            </Col>
          </Row>

          {dispatchStatus.results.length > 0 && (
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={8}>
                <Text strong>成功率:</Text>
                <br />
                <Tag color={getSuccessRate() > 90 ? 'green' : getSuccessRate() > 70 ? 'orange' : 'red'}>
                  {getSuccessRate()}%
                </Tag>
              </Col>
              <Col span={8}>
                <Text strong>平均响应时间:</Text>
                <br />
                <Tag color="blue">{getAverageResponseTime()}ms</Tag>
              </Col>
              <Col span={8}>
                <Text strong>渠道分布:</Text>
                <br />
                <Space size="small">
                  {Object.entries(channelSenders).map(([key, sender]) => {
                    const count = dispatchStatus.results.filter(r => r.channelType === key).length;
                    if (count === 0) return null;
                    return (
                      <Tag key={key} color="purple">
                        {sender.icon} {count}
                      </Tag>
                    );
                  })}
                </Space>
              </Col>
            </Row>
          )}
        </Card>

        {/* 消息列表预览 */}
        <Card title="待发送消息" size="small">
          <Space direction="vertical" style={{ width: '100%' }}>
            {messages.map((message, index) => (
              <Card key={message.id} size="small" style={{ marginBottom: 8 }}>
                <Row gutter={16} align="middle">
                  <Col span={2}>
                    <Text strong>#{index + 1}</Text>
                  </Col>
                  <Col span={4}>
                    <Tag color="blue">
                      {channelSenders[message.channelType as keyof typeof channelSenders]?.icon}
                      {channelSenders[message.channelType as keyof typeof channelSenders]?.name}
                    </Tag>
                  </Col>
                  <Col span={6}>
                    <Text>接收者: {message.receiver.name}</Text>
                  </Col>
                  <Col span={4}>
                    <Tag color={
                      message.priority === 'high' ? 'red' :
                      message.priority === 'medium' ? 'orange' : 'green'
                    }>
                      {message.priority === 'high' ? '高' :
                       message.priority === 'medium' ? '中' : '低'}优先级
                    </Tag>
                  </Col>
                  <Col span={4}>
                    <Text>模板: {message.templateId}</Text>
                  </Col>
                  <Col span={4}>
                    {dispatchStatus.results.find(r => r.messageId === message.id) ? (
                      dispatchStatus.results.find(r => r.messageId === message.id)?.success ? (
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                      ) : (
                        <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                      )
                    ) : (
                      <LoadingOutlined style={{ color: '#1890ff' }} />
                    )}
                  </Col>
                </Row>
              </Card>
            ))}
          </Space>
        </Card>

        {/* 操作按钮 */}
        <Space>
          <Button
            type="primary"
            icon={isDispatching ? <LoadingOutlined /> : <SendOutlined />}
            loading={isDispatching}
            onClick={handleDispatch}
            disabled={messages.length === 0 || isDispatching}
          >
            {isDispatching ? '正在分发...' : '开始分发'}
          </Button>

          {dispatchStatus.results.length > 0 && (
            <Button
              icon={<SendOutlined />}
              onClick={() => setShowDetails(true)}
            >
              查看详情
            </Button>
          )}

          <Button onClick={onCancel}>
            取消
          </Button>
        </Space>
      </Space>

      {/* 详细结果模态框 */}
      <Modal
        title="分发结果详情"
        open={showDetails}
        onCancel={() => setShowDetails(false)}
        footer={null}
        width={800}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          {dispatchStatus.results.map((result, index) => (
            <Card key={index} size="small">
              <Row gutter={16} align="middle">
                <Col span={2}>
                  <Text strong>#{index + 1}</Text>
                </Col>
                <Col span={4}>
                  <Tag color="blue">
                    {channelSenders[result.channelType as keyof typeof channelSenders]?.icon}
                    {result.channelType}
                  </Tag>
                </Col>
                <Col span={4}>
                  {result.success ? (
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  ) : (
                    <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                  )}
                </Col>
                <Col span={4}>
                  <Text>{result.responseTime}ms</Text>
                </Col>
                <Col span={6}>
                  <Text>{new Date(result.timestamp).toLocaleString()}</Text>
                </Col>
                <Col span={4}>
                  {result.error && (
                    <Text type="danger" style={{ fontSize: '12px' }}>
                      {result.error}
                    </Text>
                  )}
                </Col>
              </Row>
            </Card>
          ))}
        </Space>
      </Modal>
    </Card>
  );
};

export default MessageDispatcher;
