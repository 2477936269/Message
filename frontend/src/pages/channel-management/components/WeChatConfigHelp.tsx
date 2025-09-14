import React from 'react';
import { Modal, Tabs, Table, Alert, Typography, Space, Button } from 'antd';
import { QuestionCircleOutlined, CopyOutlined, BookOutlined } from '@ant-design/icons';
import { wechatConfigDocs, wechatMessageTypes, generateWeChatConfigExample } from '../utils/wechatConfigTemplate';

const { Title, Paragraph, Text } = Typography;

interface WeChatConfigHelpProps {
  visible: boolean;
  onClose: () => void;
}

const WeChatConfigHelp: React.FC<WeChatConfigHelpProps> = ({ visible, onClose }) => {
  // 核心必选配置表格数据
  const coreRequiredColumns = [
    {
      title: '配置项',
      dataIndex: 'field',
      key: 'field',
      width: 150,
    },
    {
      title: '企业微信参数',
      dataIndex: 'param',
      key: 'param',
      width: 120,
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '示例值',
      dataIndex: 'example',
      key: 'example',
      width: 200,
    },
  ];

  const coreRequiredData = [
    {
      key: '1',
      field: '企业ID（Corpid）',
      param: 'corpid',
      description: wechatConfigDocs.coreRequired.corpId,
      example: 'ww1234567890abcdef',
    },
    {
      key: '2',
      field: '应用ID（Agentid）',
      param: 'agentid',
      description: wechatConfigDocs.coreRequired.agentId,
      example: '1000001',
    },
    {
      key: '3',
      field: '应用密钥（Secret）',
      param: 'corpsecret',
      description: wechatConfigDocs.coreRequired.secret,
      example: 'abcdef1234567890abcdef',
    },
  ];

  // 功能必选配置表格数据
  const functionalRequiredColumns = [
    {
      title: '配置项',
      dataIndex: 'field',
      key: 'field',
      width: 150,
    },
    {
      title: '企业微信参数',
      dataIndex: 'param',
      key: 'param',
      width: 120,
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '示例值',
      dataIndex: 'example',
      key: 'example',
      width: 150,
    },
  ];

  const functionalRequiredData = [
    {
      key: '1',
      field: '安全模式（Safe）',
      param: 'safe',
      description: wechatConfigDocs.functionalRequired.safe,
      example: '0（普通消息）',
    },
    {
      key: '2',
      field: '重复消息检查',
      param: 'enable_duplicate_check',
      description: wechatConfigDocs.functionalRequired.enableDuplicateCheck,
      example: '1（开启）',
    },
    {
      key: '3',
      field: '重复检查间隔',
      param: 'duplicate_check_interval',
      description: wechatConfigDocs.functionalRequired.duplicateCheckInterval,
      example: '3600（1小时）',
    },
  ];

  // 消息类型表格数据
  const messageTypeColumns = [
    {
      title: '消息类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '限制',
      dataIndex: 'limit',
      key: 'limit',
      width: 120,
    },
    {
      title: '必填字段',
      dataIndex: 'requiredFields',
      key: 'requiredFields',
      width: 150,
    },
  ];

  const messageTypeData = Object.entries(wechatMessageTypes).map(([key, value]) => ({
    key,
    type: value.name,
    description: value.description,
    limit: key === 'text' || key === 'markdown' || key === 'textcard'
      ? `${(value as any).maxLength}字符`
      : key === 'image' || key === 'voice'
      ? '2MB'
      : key === 'video'
      ? '10MB'
      : key === 'file'
      ? '20MB'
      : key === 'news' || key === 'mpnews'
      ? `${(value as any).maxArticles}篇文章`
      : '无限制',
    requiredFields: value.requiredFields.join(', '),
  }));

  // 复制配置示例
  const copyConfigExample = (type: 'full' | 'minimal') => {
    const example = generateWeChatConfigExample(type);
    navigator.clipboard.writeText(example).then(() => {
      // 可以添加成功提示
    });
  };

  return (
    <Modal
      title={
        <Space>
          <QuestionCircleOutlined />
          <span>企业微信配置帮助</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={1000}
      footer={[
        <Button key="close" onClick={onClose}>
          关闭
        </Button>
      ]}
    >
      <Tabs
        items={[
          {
            key: 'overview',
            label: '配置概览',
            children: (
              <div>
                <Alert
                  message="配置分类说明"
                  description={
                    <div>
                      <Paragraph>
                        <Text strong>🔑 核心必选配置：</Text> 这些参数是企业微信接口调用的基础，必须准确填写，否则消息发送直接失败。
                      </Paragraph>
                      <Paragraph>
                        <Text strong>⚙️ 功能必选配置：</Text> 这些参数不是接口调用的"硬要求"，但业务场景需要时必须填，否则功能不完整。
                      </Paragraph>
                      <Paragraph>
                        <Text strong>🔧 可选配置：</Text> 这些参数不填也能发消息，但填了可以优化体验或适配特殊需求。
                      </Paragraph>
                    </div>
                  }
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                />

                <Title level={4}>📋 配置步骤</Title>
                <ol>
                  <li>
                    <Text strong>获取企业微信配置信息</Text>
                    <ul>
                      <li>登录企业微信管理后台：<a href="https://work.weixin.qq.com/wework_admin/" target="_blank" rel="noopener noreferrer">https://work.weixin.qq.com/wework_admin/</a></li>
                      <li>获取企业ID：进入"我的企业" → "企业信息"</li>
                      <li>创建应用：进入"应用管理" → "应用" → "创建应用"</li>
                      <li>获取应用配置：复制"AgentId"和"Secret"</li>
                    </ul>
                  </li>
                  <li>
                    <Text strong>在系统中配置</Text>
                    <ul>
                      <li>选择通道类型为"微信"，供应商为"企业微信"</li>
                      <li>填写核心必选配置（企业ID、应用ID、应用密钥）</li>
                      <li>根据需要配置功能必选配置</li>
                      <li>选择支持的消息类型</li>
                    </ul>
                  </li>
                  <li>
                    <Text strong>测试配置</Text>
                    <ul>
                      <li>使用测试功能验证连接</li>
                      <li>发送测试消息确认配置正确</li>
                    </ul>
                  </li>
                </ol>
              </div>
            )
          },
          {
            key: 'core',
            label: '核心必选配置',
            children: (
              <div>
                <Alert
                  message="重要提示"
                  description="这些配置项缺少任何一个都无法调用企业微信接口发送消息，请务必准确填写。"
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                />

                <Table
                  columns={coreRequiredColumns}
                  dataSource={coreRequiredData}
                  pagination={false}
                  size="small"
                />

                <Title level={4} style={{ marginTop: 16 }}>🔗 相关文档</Title>
                <Space direction="vertical">
                  <a href="https://developer.work.weixin.qq.com/document/path/90664" target="_blank" rel="noopener noreferrer">
                    <BookOutlined /> 企业微信开发文档
                  </a>
                  <a href="https://developer.work.weixin.qq.com/document/path/91039" target="_blank" rel="noopener noreferrer">
                    <BookOutlined /> 获取access_token
                  </a>
                </Space>
              </div>
            )
          },
          {
            key: 'functional',
            label: '功能必选配置',
            children: (
              <div>
                <Alert
                  message="场景说明"
                  description="这些配置项根据具体业务场景需要选择，不是所有场景都必须配置。"
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                />

                <Table
                  columns={functionalRequiredColumns}
                  dataSource={functionalRequiredData}
                  pagination={false}
                  size="small"
                />

                <Title level={4} style={{ marginTop: 16 }}>💡 使用建议</Title>
                <ul>
                  <li><Text strong>安全模式：</Text>普通通知消息选择0，敏感信息选择1</li>
                  <li><Text strong>重复检查：</Text>防止消息刷屏时开启，正常通知可关闭</li>
                  <li><Text strong>检查间隔：</Text>根据业务需要设置，建议1800-3600秒</li>
                </ul>
              </div>
            )
          },
          {
            key: 'messages',
            label: '消息类型',
            children: (
              <div>
                <Alert
                  message="消息类型说明"
                  description="企业微信支持多种消息类型，每种类型都有特定的格式要求和限制。"
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                />

                <Table
                  columns={messageTypeColumns}
                  dataSource={messageTypeData}
                  pagination={false}
                  size="small"
                />

                <Title level={4} style={{ marginTop: 16 }}>📝 消息类型选择建议</Title>
                <ul>
                  <li><Text strong>文本消息：</Text>适合简单通知，支持纯文本内容</li>
                  <li><Text strong>Markdown消息：</Text>适合格式化文本，支持粗体、斜体、链接等</li>
                  <li><Text strong>文本卡片：</Text>适合带链接的通知，支持标题、描述、按钮</li>
                  <li><Text strong>图文消息：</Text>适合复杂内容展示，支持图片和链接</li>
                  <li><Text strong>文件消息：</Text>适合发送文档、图片等文件</li>
                </ul>
              </div>
            )
          },
          {
            key: 'examples',
            label: '配置示例',
            children: (
              <div>
                <Title level={4}>📋 完整配置示例</Title>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div style={{
                    padding: '12px',
                    background: '#f5f5f5',
                    borderRadius: '4px',
                    border: '1px solid #d9d9d9'
                  }}>
                    <Space style={{ marginBottom: 8 }}>
                      <Text strong>完整配置（推荐）：</Text>
                      <Button
                        size="small"
                        icon={<CopyOutlined />}
                        onClick={() => copyConfigExample('full')}
                      >
                        复制
                      </Button>
                    </Space>
                    <pre style={{
                      background: '#fff',
                      padding: '8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      overflow: 'auto'
                    }}>
                      {generateWeChatConfigExample('full')}
                    </pre>
                  </div>

                  <div style={{
                    padding: '12px',
                    background: '#f5f5f5',
                    borderRadius: '4px',
                    border: '1px solid #d9d9d9'
                  }}>
                    <Space style={{ marginBottom: 8 }}>
                      <Text strong>最小配置（仅必选）：</Text>
                      <Button
                        size="small"
                        icon={<CopyOutlined />}
                        onClick={() => copyConfigExample('minimal')}
                      >
                        复制
                      </Button>
                    </Space>
                    <pre style={{
                      background: '#fff',
                      padding: '8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      overflow: 'auto'
                    }}>
                      {generateWeChatConfigExample('minimal')}
                    </pre>
                  </div>
                </Space>

                <Title level={4} style={{ marginTop: 16 }}>⚠️ 注意事项</Title>
                <ul>
                  <li>请将示例中的占位符替换为您的实际配置值</li>
                  <li>企业ID必须以"ww_"开头</li>
                  <li>应用密钥长度不能少于32位</li>
                  <li>应用ID必须是数字格式</li>
                  <li>建议至少支持"text"消息类型</li>
                </ul>
              </div>
            )
          }
        ]}
      />
    </Modal>
  );
};

export default WeChatConfigHelp;
