import { message } from '../../../utils/message';
// SmartAdapter.tsx - 智能适配器组件
// 用于模板管理的智能适配功能

import React, { useState, useEffect } from 'react';
import { Card, Form, Select, Input, Button, Space, Tag, Row, Col, Typography, Modal } from 'antd';
import { RobotOutlined, SendOutlined, EyeOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

// 接收对象接口
interface Receiver {
  id: string;
  name: string;
  channelPreferences: string[]; // 渠道偏好
  messageType: string; // 消息类型
  contactInfo: {
    phone?: string;
    email?: string;
    wechatId?: string;
    wecomId?: string;
    dingtalkId?: string;
  };
}

// 基础消息信息接口
interface BaseMessageInfo {
  source: string; // 来源
  sender: string; // 发送者
  receiver: Receiver; // 接收者
  content: string; // 内容
  scenario: string; // 场景
  priority: 'high' | 'medium' | 'low'; // 优先级
}

// 适配结果接口
interface AdaptationResult {
  selectedTemplate: any;
  templateType: string;
  adaptedContent: any;
  confidence: number; // 匹配置信度
  reason: string; // 选择原因
}

// 智能适配器属性
interface SmartAdapterProps {
  baseMessageInfo: BaseMessageInfo;
  availableTemplates: any[];
  onAdaptationComplete?: (result: AdaptationResult) => void;
  onSendMessage?: (message: any) => void;
}

// 智能适配器组件
const SmartAdapter: React.FC<SmartAdapterProps> = ({
  baseMessageInfo,
  availableTemplates,
  onAdaptationComplete,
  onSendMessage,
}) => {
  const [form] = Form.useForm();
  const [adaptationResult, setAdaptationResult] = useState<AdaptationResult | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // 渠道类型配置
  const channelConfigs = {
    wechat: {
      name: '微信',
      icon: '💬',
      priority: 1,
      conditions: ['wechatId', 'channelPreferences.includes("wechat")'],
    },
    sms: {
      name: '短信',
      icon: '📱',
      priority: 2,
      conditions: ['phone', 'channelPreferences.includes("sms")'],
    },
    wecom: {
      name: '企业微信',
      icon: '🏢',
      priority: 3,
      conditions: ['wecomId', 'channelPreferences.includes("wecom")'],
    },
    dingtalk: {
      name: '钉钉',
      icon: '🔔',
      priority: 4,
      conditions: ['dingtalkId', 'channelPreferences.includes("dingtalk")'],
    },
  };

  // 智能适配算法
  const performAdaptation = (messageInfo: BaseMessageInfo, templates: any[]): AdaptationResult => {
    const { receiver, scenario, priority } = messageInfo;

    // 1. 根据接收者属性确定可用渠道
    const availableChannels = Object.entries(channelConfigs)
      .filter(([channelType, config]) => {
        return config.conditions.some(condition => {
          if (condition.includes('.')) {
            const [obj, prop] = condition.split('.');
            return receiver.contactInfo[prop as keyof typeof receiver.contactInfo];
          }
          return eval(condition);
        });
      })
      .sort(([, a], [, b]) => a.priority - b.priority);

    // 2. 根据场景和优先级筛选模板
    const candidateTemplates = templates.filter(template => {
      const scenarioMatch = template.applicable_scenario === scenario;
      const statusMatch = template.template_status === 'enabled';
      return scenarioMatch && statusMatch;
    });

    // 3. 选择最佳模板
    let selectedTemplate = null;
    let selectedChannel = null;
    let confidence = 0;
    let reason = '';

    for (const [channelType, channelConfig] of availableChannels) {
      const channelTemplates = candidateTemplates.filter(
        template => template.template_type === channelType
      );

      if (channelTemplates.length > 0) {
        // 根据优先级选择模板
        selectedTemplate = channelTemplates[0];
        selectedChannel = channelType;
        confidence = 0.8 + (0.2 * (1 / channelConfig.priority));
        reason = `根据接收者偏好选择了${channelConfig.name}渠道`;
        break;
      }
    }

    // 4. 如果没有找到匹配的模板，使用默认渠道
    if (!selectedTemplate) {
      const defaultChannel = availableChannels[0];
      if (defaultChannel) {
        selectedTemplate = candidateTemplates[0] || templates[0];
        selectedChannel = defaultChannel[0];
        confidence = 0.6;
        reason = `使用默认${defaultChannel[1].name}渠道`;
      }
    }

    // 5. 生成适配后的内容
    const adaptedContent = generateAdaptedContent(selectedTemplate, messageInfo, selectedChannel || 'unknown');

    return {
      selectedTemplate,
      templateType: selectedChannel || 'unknown',
      adaptedContent,
      confidence,
      reason,
    };
  };

  // 生成适配后的内容
  const generateAdaptedContent = (template: any, messageInfo: BaseMessageInfo, channelType: string) => {
    const { content, source, sender } = messageInfo;

    // 根据渠道类型生成不同的内容格式
    switch (channelType) {
      case 'wechat':
        return {
          title: template.template_content?.title || '消息通知',
          content: content,
          url: template.template_content?.url || '',
          sender: sender,
        };

      case 'sms':
        return {
          signature: template.template_content?.signature || '企业通知',
          content: content,
          shortUrl: template.template_content?.shortUrl || '',
        };

      case 'wecom':
        return {
          title: template.template_content?.title || '企业消息',
          description: content,
          url: template.template_content?.url || '',
          btnText: template.template_content?.btnText || '查看详情',
        };

      case 'dingtalk':
        return {
          title: template.template_content?.title || '钉钉通知',
          content: content,
          url: template.template_content?.url || '',
        };

      default:
        return { content };
    }
  };

  // 执行智能适配
  const handleAdaptation = async () => {
    setLoading(true);
    try {
      const values = form.getFieldsValue();
      const messageInfo: BaseMessageInfo = {
        ...baseMessageInfo,
        ...values,
      };

      const result = performAdaptation(messageInfo, availableTemplates);
      setAdaptationResult(result);

      if (onAdaptationComplete) {
        onAdaptationComplete(result);
      }

      message.success('智能适配完成');
    } catch (error) {
      console.error('智能适配失败:', error);
      message.error('智能适配失败');
    } finally {
      setLoading(false);
    }
  };

  // 发送消息
  const handleSendMessage = () => {
    if (!adaptationResult) {
      message.warning('请先执行智能适配');
      return;
    }

    if (onSendMessage) {
      onSendMessage({
        ...adaptationResult.adaptedContent,
        receiver: baseMessageInfo.receiver,
        templateId: adaptationResult.selectedTemplate.template_id,
        channelType: adaptationResult.templateType,
      });
    }
  };

  // 预览消息
  const handlePreview = () => {
    if (!adaptationResult) {
      message.warning('请先执行智能适配');
      return;
    }
    setPreviewVisible(true);
  };

  return (
    <Card title="智能模板适配器" extra={<RobotOutlined />}>
      <Form form={form} layout="vertical" initialValues={baseMessageInfo}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="消息来源" name="source">
              <Input placeholder="请输入消息来源" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="发送者" name="sender">
              <Input placeholder="请输入发送者" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="消息内容" name="content">
          <TextArea
            rows={4}
            placeholder="请输入消息内容"
            showCount
            maxLength={500}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="适用场景" name="scenario">
              <Select placeholder="请选择场景">
                <Option value="order_notification">订单通知</Option>
                <Option value="verification_code">验证码发送</Option>
                <Option value="activity_promotion">活动推广</Option>
                <Option value="system_alert">系统告警</Option>
                <Option value="meeting_reminder">会议提醒</Option>
                <Option value="approval_notification">审批通知</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="优先级" name="priority">
              <Select placeholder="请选择优先级">
                <Option value="high">高</Option>
                <Option value="medium">中</Option>
                <Option value="low">低</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="接收者">
              <Text type="secondary">
                {baseMessageInfo.receiver.name}
                <br />
                <small>偏好: {baseMessageInfo.receiver.channelPreferences.join(', ')}</small>
              </Text>
            </Form.Item>
          </Col>
        </Row>

        <Space>
          <Button
            type="primary"
            icon={<RobotOutlined />}
            loading={loading}
            onClick={handleAdaptation}
          >
            智能适配
          </Button>

          {adaptationResult && (
            <>
              <Button
                icon={<EyeOutlined />}
                onClick={handlePreview}
              >
                预览
              </Button>
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSendMessage}
              >
                发送消息
              </Button>
            </>
          )}
        </Space>

        {/* 适配结果展示 */}
        {adaptationResult && (
          <Card
            title="适配结果"
            size="small"
            style={{ marginTop: 16 }}
            extra={
              <Tag color={adaptationResult.confidence > 0.8 ? 'green' : 'orange'}>
                置信度: {(adaptationResult.confidence * 100).toFixed(0)}%
              </Tag>
            }
          >
            <Row gutter={16}>
              <Col span={8}>
                <Text strong>选择渠道:</Text>
                <br />
                <Tag color="blue">
                  {channelConfigs[adaptationResult.templateType as keyof typeof channelConfigs]?.icon}
                  {channelConfigs[adaptationResult.templateType as keyof typeof channelConfigs]?.name}
                </Tag>
              </Col>
              <Col span={8}>
                <Text strong>模板名称:</Text>
                <br />
                <Text>{adaptationResult.selectedTemplate.template_name}</Text>
              </Col>
              <Col span={8}>
                <Text strong>选择原因:</Text>
                <br />
                <Text type="secondary">{adaptationResult.reason}</Text>
              </Col>
            </Row>
          </Card>
        )}
      </Form>

      {/* 预览模态框 */}
      <Modal
        title="消息预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={600}
      >
        {adaptationResult && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Text strong>渠道类型:</Text> {adaptationResult.templateType}
              <br />
              <Text strong>模板名称:</Text> {adaptationResult.selectedTemplate.template_name}
            </Card>

            <Card title="适配后内容" size="small">
              <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                {JSON.stringify(adaptationResult.adaptedContent, null, 2)}
              </pre>
            </Card>
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default SmartAdapter;
