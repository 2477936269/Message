import { message } from '../../../utils/message';
// UniversalTemplateSystem.tsx - 通用模板系统主页面
// 整合智能适配器、通用编辑器、模板转换器和消息分发引擎

import React, { useState, useEffect } from 'react';
import { Card, Tabs, Space, Button, Row, Col, Typography, Divider, Tag } from 'antd';
import {
  RobotOutlined,
  EditOutlined,
  SyncOutlined,
  SendOutlined,
  PlusOutlined,
  EyeOutlined,
} from '@ant-design/icons';

import SmartAdapter from './SmartAdapter';
import UnifiedTemplateEditor from './UnifiedTemplateEditor';
import TemplateConverter from './TemplateConverter';
import MessageDispatcher from './MessageDispatcher';


const { Title, Text } = Typography;

// 系统状态接口
interface SystemState {
  currentStep: 'adapter' | 'editor' | 'converter' | 'dispatcher';
  baseMessageInfo: any;
  selectedTemplate: any;
  convertedTemplate: any;
  messages: any[];
  availableTemplates: any[];
}

// 通用模板系统属性
interface UniversalTemplateSystemProps {
  onClose?: () => void;
}

// 通用模板系统组件
const UniversalTemplateSystem: React.FC<UniversalTemplateSystemProps> = ({
  onClose,
}) => {
  const [systemState, setSystemState] = useState<SystemState>({
    currentStep: 'adapter',
    baseMessageInfo: {
      source: '系统',
      sender: '管理员',
      receiver: {
        id: 'user001',
        name: '张三',
        channelPreferences: ['wechat', 'sms'],
        messageType: 'notification',
        contactInfo: {
          phone: '13800138000',
          wechatId: 'zhangsan123',
          email: 'zhangsan@example.com',
        },
      },
      content: '',
      scenario: 'order_notification',
      priority: 'medium' as const,
    },
    selectedTemplate: null,
    convertedTemplate: null,
    messages: [],
    availableTemplates: [
      {
        template_id: 'tpl_001',
        template_name: '订单通知模板',
        template_type: 'wechat',
        applicable_scenario: 'order_notification',
        template_content: {
          title: '订单状态更新',
          content: '您的订单{{orderNo}}状态已更新为{{status}}，请及时查看。',
          url: 'https://example.com/order/{{orderNo}}',
        },
        template_variables: [
          { name: 'orderNo', type: 'string', desc: '订单号', required: true },
          { name: 'status', type: 'string', desc: '订单状态', required: true },
        ],
        template_status: 'enabled',
        version: 1,
      },
      {
        template_id: 'tpl_002',
        template_name: '验证码模板',
        template_type: 'sms',
        applicable_scenario: 'verification_code',
        template_content: {
          signature: '企业通知',
          content: '您的验证码是${code}，${expireTime}分钟内有效，请勿泄露给他人。',
        },
        template_variables: [
          { name: 'code', type: 'string', desc: '验证码', required: true },
          { name: 'expireTime', type: 'number', desc: '有效期', required: true },
        ],
        template_status: 'enabled',
        version: 1,
      },
      {
        template_id: 'tpl_003',
        template_name: '会议提醒模板',
        template_type: 'wecom',
        applicable_scenario: 'meeting_reminder',
        template_content: {
          title: '会议提醒',
          description: '您有一个会议将在{{meetingTime}}开始，主题：{{meetingTopic}}',
          url: 'https://example.com/meeting/{{meetingId}}',
          btnText: '加入会议',
        },
        template_variables: [
          { name: 'meetingTime', type: 'datetime', desc: '会议时间', required: true },
          { name: 'meetingTopic', type: 'string', desc: '会议主题', required: true },
          { name: 'meetingId', type: 'string', desc: '会议ID', required: true },
        ],
        template_status: 'enabled',
        version: 1,
      },
    ],
  });

  // 处理智能适配完成
  const handleAdaptationComplete = (result: any) => {
    setSystemState(prev => ({
      ...prev,
      selectedTemplate: result.selectedTemplate,
      currentStep: 'converter',
    }));
    message.success('智能适配完成，进入模板转换阶段');
  };

  // 处理消息发送
  const handleSendMessage = (messageData: any) => {
    const newMessage = {
      id: `msg_${Date.now()}`,
      channelType: messageData.channelType,
      content: messageData,
      receiver: systemState.baseMessageInfo.receiver,
      templateId: messageData.templateId,
      metadata: {
        source: systemState.baseMessageInfo.source,
        sender: systemState.baseMessageInfo.sender,
        scenario: systemState.baseMessageInfo.scenario,
      },
      priority: systemState.baseMessageInfo.priority,
    };

    setSystemState(prev => ({
      ...prev,
      messages: [...prev.messages, newMessage],
      currentStep: 'dispatcher',
    }));
  };

  // 处理模板转换完成
  const handleConversionComplete = (result: any) => {
    if (result.success) {
      setSystemState(prev => ({
        ...prev,
        convertedTemplate: result.channelTemplate,
      }));
      message.success('模板转换完成');
    } else {
      message.error(`模板转换失败: ${result.errors.join(', ')}`);
    }
  };

  // 处理消息分发完成
  const handleDispatchComplete = (status: any) => {
    message.success(`消息分发完成！成功率: ${Math.round((status.sent / status.total) * 100)}%`);
  };

  // 创建新模板
  const handleCreateTemplate = () => {
    setSystemState(prev => ({
      ...prev,
      currentStep: 'editor',
    }));
  };

  // 保存模板
  const handleSaveTemplate = (templateData: any) => {
    const newTemplate = {
      ...templateData,
      template_id: `tpl_${Date.now()}`,
      version: 1,
      created_time: new Date().toISOString(),
    };

    setSystemState(prev => ({
      ...prev,
      availableTemplates: [...prev.availableTemplates, newTemplate],
      currentStep: 'adapter',
    }));

    message.success('模板保存成功');
  };

  // 渲染步骤指示器
  const renderStepIndicator = () => {
    const steps = [
      { key: 'adapter', title: '智能适配', icon: <RobotOutlined /> },
      { key: 'editor', title: '模板编辑', icon: <EditOutlined /> },
      { key: 'converter', title: '模板转换', icon: <SyncOutlined /> },
      { key: 'dispatcher', title: '消息分发', icon: <SendOutlined /> },
    ];

    return (
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {steps.map((step, index) => (
          <Col span={6} key={step.key}>
            <Card
              size="small"
              style={{
                textAlign: 'center',
                borderColor: systemState.currentStep === step.key ? '#1890ff' : '#d9d9d9',
                backgroundColor: systemState.currentStep === step.key ? '#f0f8ff' : '#fff',
              }}
            >
              <Space direction="vertical" size="small">
                <div style={{ fontSize: '20px', color: systemState.currentStep === step.key ? '#1890ff' : '#999' }}>
                  {step.icon}
                </div>
                <Text strong style={{ color: systemState.currentStep === step.key ? '#1890ff' : '#666' }}>
                  {step.title}
                </Text>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  步骤 {index + 1}
                </Text>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
    );
  };

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <Card>
        <Title level={3}>通用模板管理系统</Title>
        <Text type="secondary">
          支持多类型模板自动适配的统一消息管理平台
        </Text>

        <Divider />

        {/* 步骤指示器 */}
        {renderStepIndicator()}

        {/* 主要内容区域 */}
        <Tabs
          activeKey={systemState.currentStep}
          onChange={(key) => setSystemState(prev => ({ ...prev, currentStep: key as 'adapter' | 'editor' | 'converter' | 'dispatcher' }))}
          items={[
            {
              key: 'adapter',
              label: '智能适配',
              children: (
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Card title="智能模板适配" extra={<RobotOutlined />}>
                    <SmartAdapter
                      baseMessageInfo={systemState.baseMessageInfo}
                      availableTemplates={systemState.availableTemplates}
                      onAdaptationComplete={handleAdaptationComplete}
                      onSendMessage={handleSendMessage}
                    />
                  </Card>

                  <Card title="可用模板列表" size="small">
                    <Space wrap>
                      {systemState.availableTemplates.map(template => (
                        <Card
                          key={template.template_id}
                          size="small"
                          style={{ width: 300, marginBottom: 8 }}
                          extra={
                            <Tag color={template.template_status === 'enabled' ? 'green' : 'orange'}>
                              {template.template_status === 'enabled' ? '启用' : '禁用'}
                            </Tag>
                          }
                        >
                          <Text strong>{template.template_name}</Text>
                          <br />
                          <Text type="secondary">{template.template_type}</Text>
                          <br />
                          <Text type="secondary">{template.applicable_scenario}</Text>
                        </Card>
                      ))}
                    </Space>
                  </Card>
                </Space>
              )
            },
            {
              key: 'editor',
              label: '模板编辑',
              children: (
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Card title="通用模板编辑器" extra={<EditOutlined />}>
                    <UnifiedTemplateEditor
                      onSave={handleSaveTemplate}
                      onPreview={(template) => console.log('预览模板:', template)}
                      onCancel={() => setSystemState(prev => ({ ...prev, currentStep: 'adapter' }))}
                    />
                  </Card>
                </Space>
              )
            },
            {
              key: 'converter',
              label: '模板转换',
              children: (
                <Space direction="vertical" style={{ width: '100%' }}>
                  {systemState.selectedTemplate && (
                    <Card title="模板转换器" extra={<SyncOutlined />}>
                      <TemplateConverter
                        universalTemplate={systemState.selectedTemplate}
                        targetChannel={systemState.selectedTemplate.template_type}
                        variableValues={{
                          orderNo: 'ORD20231201001',
                          status: '已发货',
                          code: '123456',
                          expireTime: 5,
                          meetingTime: '2023-12-01 14:00:00',
                          meetingTopic: '项目进度讨论',
                          meetingId: 'MTG001',
                        }}
                        onConversionComplete={handleConversionComplete}
                      />
                    </Card>
                  )}

                  {systemState.convertedTemplate && (
                    <Card title="转换结果" size="small">
                      <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                        {JSON.stringify(systemState.convertedTemplate, null, 2)}
                      </pre>
                    </Card>
                  )}
                </Space>
              )
            },
            {
              key: 'dispatcher',
              label: '消息分发',
              children: (
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Card title="消息分发引擎" extra={<SendOutlined />}>
                    <MessageDispatcher
                      messages={systemState.messages}
                      onDispatchComplete={handleDispatchComplete}
                      onCancel={() => setSystemState(prev => ({ ...prev, currentStep: 'adapter' }))}
                    />
                  </Card>
                </Space>
              )
            }
          ]}
        />

        {/* 操作按钮 */}
        <Divider />
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreateTemplate}
          >
            创建新模板
          </Button>

          <Button
            icon={<EyeOutlined />}
            onClick={() => console.log('查看系统状态:', systemState)}
          >
            查看状态
          </Button>

          {onClose && (
            <Button onClick={onClose}>
              关闭
            </Button>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default UniversalTemplateSystem;
