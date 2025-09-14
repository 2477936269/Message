import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Form,
  Input,
  Select,
  Button,
  Space,
  message,
  Modal,
  Divider,
  Row,
  Col,
  Switch,
  InputNumber,
  Upload,
  Tag,
  Tooltip,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  SaveOutlined,
  ExperimentOutlined,
  CodeOutlined,
  LinkOutlined,
  PictureOutlined,
} from '@ant-design/icons';



const { Option } = Select;
const { TextArea } = Input;

interface TemplateEditorProps {
  visible: boolean;
  template?: any;
  onCancel: () => void;
  onSave: (template: any) => void;
}

interface ChannelContent {
  channelType: 'wechat' | 'sms' | 'wecom' | 'dingtalk';
  contentType: 'text' | 'html' | 'json' | 'rich_text';
  content: string;
  signature?: string;
  jumpUrl?: string;
  jumpType?: 'internal' | 'external' | 'miniprogram';
  styleConfig?: any;
}

interface TemplateVariable {
  variableName: string;
  variableType: 'string' | 'number' | 'date' | 'datetime' | 'boolean';
  description: string;
  defaultValue?: string;
  isRequired: boolean;
  validationRule?: string;
}

const TemplateEditor: React.FC<TemplateEditorProps> = ({
  visible,
  template,
  onCancel,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('basic');
  const [channelContents, setChannelContents] = useState<ChannelContent[]>([]);
  const [variables, setVariables] = useState<TemplateVariable[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [testVisible, setTestVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // 初始化数据
  useEffect(() => {
    if (visible && template) {
      form.setFieldsValue({
        templateName: template.template_name,
        templateType: template.template_type,
        applicableScenario: template.applicable_scenario,
        templateStatus: template.template_status,
      });
      setChannelContents(template.contents || []);
      setVariables(template.variables || []);
    } else if (visible) {
      form.resetFields();
      setChannelContents([]);
      setVariables([]);
    }
  }, [visible, template, form]);

  // 添加通道内容
  const addChannelContent = (channelType: string) => {
    const newContent: ChannelContent = {
      channelType: channelType as any,
      contentType: 'text',
      content: '',
    };
    setChannelContents([...channelContents, newContent]);
  };

  // 删除通道内容
  const removeChannelContent = (index: number) => {
    const newContents = channelContents.filter((_, i) => i !== index);
    setChannelContents(newContents);
  };

  // 更新通道内容
  const updateChannelContent = (index: number, field: string, value: any) => {
    const newContents = [...channelContents];
    newContents[index] = { ...newContents[index], [field]: value };
    setChannelContents(newContents);
  };

  // 添加变量
  const addVariable = () => {
    const newVariable: TemplateVariable = {
      variableName: '',
      variableType: 'string',
      description: '',
      isRequired: false,
    };
    setVariables([...variables, newVariable]);
  };

  // 删除变量
  const removeVariable = (index: number) => {
    const newVariables = variables.filter((_, i) => i !== index);
    setVariables(newVariables);
  };

  // 更新变量
  const updateVariable = (index: number, field: string, value: any) => {
    const newVariables = [...variables];
    newVariables[index] = { ...newVariables[index], [field]: value };
    setVariables(newVariables);
  };

  // 保存模板
  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      if (channelContents.length === 0) {
        message.error('请至少添加一个通道的内容');
        return;
      }

      if (variables.length === 0) {
        message.error('请至少添加一个变量');
        return;
      }

      const templateData = {
        ...values,
        contents: channelContents,
        variables: variables,
      };

      setLoading(true);
      await onSave(templateData);
      setLoading(false);
      message.success('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
      message.error('保存失败');
    }
  };

  // 预览模板
  const handlePreview = () => {
    setPreviewVisible(true);
  };

  // 测试模板
  const handleTest = () => {
    setTestVisible(true);
  };

  // 渲染通道内容编辑器
  const renderChannelContentEditor = (content: ChannelContent, index: number) => {
    const { channelType, contentType, content: contentText } = content;

    return (
      <Card
        key={index}
        size="small"
        title={`${getChannelName(channelType)}内容`}
        extra={
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => removeChannelContent(index)}
          />
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="内容类型">
              <Select
                value={contentType}
                onChange={(value) => updateChannelContent(index, 'contentType', value)}
              >
                <Option value="text">纯文本</Option>
                <Option value="html">HTML</Option>
                <Option value="json">JSON</Option>
                <Option value="rich_text">富文本</Option>
              </Select>
            </Form.Item>
          </Col>
          {channelType === 'sms' && (
            <Col span={12}>
              <Form.Item label="短信签名">
                <Select
                  placeholder="选择短信签名"
                  value={content.signature}
                  onChange={(value) => updateChannelContent(index, 'signature', value)}
                >
                  <Option value="【公司名】">【公司名】</Option>
                  <Option value="【产品名】">【产品名】</Option>
                  <Option value="【服务名】">【服务名】</Option>
                </Select>
              </Form.Item>
            </Col>
          )}
        </Row>

        <Form.Item label="内容">
          {contentType === 'rich_text' ? (
            <TextArea
              rows={8}
              value={contentText}
              onChange={(e) => updateChannelContent(index, 'content', e.target.value)}
              placeholder="请输入富文本内容，支持HTML标签"
            />
          ) : contentType === 'json' ? (
            <TextArea
              rows={8}
              value={contentText}
              onChange={(e) => updateChannelContent(index, 'content', e.target.value)}
              placeholder="请输入JSON格式的内容"
            />
          ) : (
            <TextArea
              rows={6}
              value={contentText}
              onChange={(e) => updateChannelContent(index, 'content', e.target.value)}
              placeholder={`请输入${getChannelName(channelType)}内容，使用 {{变量名}} 或 ${'{变量名}'} 表示变量`}
            />
          )}
        </Form.Item>

        {(channelType === 'wechat' || channelType === 'wecom' || channelType === 'dingtalk') && (
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="跳转链接">
                <Input
                  value={content.jumpUrl}
                  onChange={(e) => updateChannelContent(index, 'jumpUrl', e.target.value)}
                  placeholder="请输入跳转链接"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="跳转类型">
                <Select
                  value={content.jumpType}
                  onChange={(value) => updateChannelContent(index, 'jumpType', value)}
                  placeholder="选择跳转类型"
                >
                  <Option value="internal">内部链接</Option>
                  <Option value="external">外部链接</Option>
                  <Option value="miniprogram">小程序</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        )}
      </Card>
    );
  };

  // 渲染变量编辑器
  const renderVariableEditor = (variable: TemplateVariable, index: number) => {
    return (
      <Card
        key={index}
        size="small"
        title={`变量 ${index + 1}`}
        extra={
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => removeVariable(index)}
          />
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="变量名" required>
              <Input
                value={variable.variableName}
                onChange={(e) => updateVariable(index, 'variableName', e.target.value)}
                placeholder="如：username"
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="变量类型" required>
              <Select
                value={variable.variableType}
                onChange={(value) => updateVariable(index, 'variableType', value)}
              >
                <Option value="string">字符串</Option>
                <Option value="number">数字</Option>
                <Option value="date">日期</Option>
                <Option value="datetime">日期时间</Option>
                <Option value="boolean">布尔值</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="是否必填">
              <Switch
                checked={variable.isRequired}
                onChange={(checked) => updateVariable(index, 'isRequired', checked)}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="描述">
              <Input
                value={variable.description}
                onChange={(e) => updateVariable(index, 'description', e.target.value)}
                placeholder="变量说明"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="默认值">
              <Input
                value={variable.defaultValue}
                onChange={(e) => updateVariable(index, 'defaultValue', e.target.value)}
                placeholder="默认值"
              />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="验证规则">
          <Input
            value={variable.validationRule}
            onChange={(e) => updateVariable(index, 'validationRule', e.target.value)}
            placeholder="正则表达式或其他验证规则"
          />
        </Form.Item>
      </Card>
    );
  };

  // 获取通道名称
  const getChannelName = (channelType: string) => {
    const channelNames: Record<string, string> = {
      wechat: '微信',
      sms: '短信',
      wecom: '企业微信',
      dingtalk: '钉钉',
    };
    return channelNames[channelType] || channelType;
  };

  return (
    <Modal
      title={template ? '编辑模板' : '新建模板'}
      open={visible}
      onCancel={onCancel}
      width={1200}
      footer={null}
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
  {
    key: 'basic',
    label: '基本信息',
    children: (
              <div>
                <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name='templateName'
                    label='模板名称'
                    rules={[{ required: true, message: '请输入模板名称' }]}
                  >
                    <Input placeholder='请输入模板名称' />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name='templateType'
                    label='模板类型'
                    rules={[{ required: true, message: '请选择模板类型' }]}
                  >
                    <Select placeholder='请选择模板类型'>
                      <Option value='wechat'>微信</Option>
                      <Option value='sms'>短信</Option>
                      <Option value='wecom'>企业微信</Option>
                      <Option value='dingtalk'>钉钉</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name='applicableScenario' label='适用场景'>
                    <Input placeholder='如：订单通知、验证码发送' />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name='templateStatus' label='模板状态'>
                    <Select defaultValue='draft'>
                      <Option value='draft'>草稿</Option>
                      <Option value='enabled'>启用</Option>
                      <Option value='disabled'>禁用</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              </div>
            )
  },
  {
    key: 'content',
    label: '通道内容',
    children: (
              <div>
                <Alert
                message='通道内容配置'
                description='为不同消息通道配置对应的模板内容，支持变量替换'
                type='info'
                style={{ marginBottom: 16 }}
              />

              {channelContents.map((content, index) => (
                <div key={index}>
                  {renderChannelContentEditor(content, index)}
                </div>
              ))}

              <Card size='small' style={{ borderStyle: 'dashed' }}>
                <Space direction='vertical' style={{ width: '100%' }}>
                  <div>添加通道内容：</div>
                  <Space>
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => addChannelContent('wechat')}
                      disabled={channelContents.some(c => c.channelType === 'wechat')}
                    >
                      微信
                    </Button>
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => addChannelContent('sms')}
                      disabled={channelContents.some(c => c.channelType === 'sms')}
                    >
                      短信
                    </Button>
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => addChannelContent('wecom')}
                      disabled={channelContents.some(c => c.channelType === 'wecom')}
                    >
                      企业微信
                    </Button>
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => addChannelContent('dingtalk')}
                      disabled={channelContents.some(c => c.channelType === 'dingtalk')}
                    >
                      钉钉
                    </Button>
                  </Space>
                </Space>
            </Card>
              </div>
            )
  },
  {
    key: 'variables',
    label: '变量配置',
    children: (
              <div>
                <Alert
                message='变量配置'
                description='定义模板中使用的变量，支持多种数据类型和验证规则'
                type='info'
                style={{ marginBottom: 16 }}
              />

              {variables.map((variable, index) => (
                <div key={index}>
                  {renderVariableEditor(variable, index)}
                </div>
              ))}

              <Button
                type='dashed'
                icon={<PlusOutlined />}
                onClick={addVariable}
                style={{ width: '100%' }}
              >
                添加变量
            </Button>
              </div>
            )
  },
  {
    key: 'preview',
    label: '预览测试',
    children: (
              <div>
                <Space direction='vertical' style={{ width: '100%' }}>
                <Card title='模板预览'>
                  <Space>
                    <Button icon={<EyeOutlined />} onClick={handlePreview}>
                      预览模板
                    </Button>
                    <Button icon={<ExperimentOutlined />} onClick={handleTest}>
                      测试发送
                    </Button>
                  </Space>
                </Card>
                <Card title='操作'>
                  <Space>
                    <Button
                      type='primary'
                      icon={<SaveOutlined />}
                      loading={loading}
                      onClick={handleSave}
                    >
                      保存模板
                    </Button>
                    <Button onClick={onCancel}>
                      取消
                    </Button>
                  </Space>
                </Card>
            </Space>
              </div>
            )
  }
]} />
      </Form>
    </Modal>
  );
};

export default TemplateEditor;
