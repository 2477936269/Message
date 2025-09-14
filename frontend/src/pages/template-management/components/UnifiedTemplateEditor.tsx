// UnifiedTemplateEditor.tsx - 通用模板编辑器
// 支持多类型模板的统一编辑界面

import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Tabs,
  Space,
  Tag,
  Divider,
  message,
  Row,
  Col,
  Typography,
  Switch,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  CodeOutlined,
  SaveOutlined,
} from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

// 模板变量接口
interface TemplateVariable {
  name: string;
  type: string;
  desc: string;
  required: boolean;
  defaultValue?: string;
}

// 通用模板编辑器属性
interface UnifiedTemplateEditorProps {
  initialValues?: any;
  onSave?: (template: any) => void;
  onPreview?: (template: any) => void;
  onCancel?: () => void;
}

// 渠道类型配置
const channelConfigs = {
  wechat: {
    name: '微信',
    icon: '💬',
    fields: ['title', 'content', 'url', 'imageUrl'],
    maxLength: { title: 64, content: 500, url: 200 },
  },
  sms: {
    name: '短信',
    icon: '📱',
    fields: ['signature', 'content', 'shortUrl'],
    maxLength: { signature: 20, content: 70, shortUrl: 200 },
  },
  wecom: {
    name: '企业微信',
    icon: '🏢',
    fields: ['title', 'description', 'url', 'btnText'],
    maxLength: { title: 64, description: 500, url: 200, btnText: 20 },
  },
  dingtalk: {
    name: '钉钉',
    icon: '🔔',
    fields: ['title', 'content', 'url', 'actionCard'],
    maxLength: { title: 64, content: 500, url: 200 },
  },
};

// 场景配置
const scenarioConfigs = {
  order_notification: { name: '订单通知', icon: '📦' },
  verification_code: { name: '验证码发送', icon: '🔐' },
  activity_promotion: { name: '活动推广', icon: '🎉' },
  system_alert: { name: '系统告警', icon: '⚠️' },
  meeting_reminder: { name: '会议提醒', icon: '📅' },
  approval_notification: { name: '审批通知', icon: '✅' },
  other: { name: '其他', icon: '📝' },
};

// 变量类型配置
const variableTypes = [
  { value: 'string', label: '字符串', icon: '📝' },
  { value: 'number', label: '数字', icon: '🔢' },
  { value: 'date', label: '日期', icon: '📅' },
  { value: 'datetime', label: '日期时间', icon: '⏰' },
  { value: 'boolean', label: '布尔值', icon: '✅' },
  { value: 'array', label: '数组', icon: '📋' },
  { value: 'object', label: '对象', icon: '📦' },
];

const UnifiedTemplateEditor: React.FC<UnifiedTemplateEditorProps> = ({
  initialValues,
  onSave,
  onPreview,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('basic');
  const [templateType, setTemplateType] = useState('wechat');
  const [variables, setVariables] = useState<TemplateVariable[]>([]);
  const [previewData, setPreviewData] = useState<any>({});

  // 初始化表单数据
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
      setTemplateType(initialValues.template_type || 'wechat');
      if (initialValues.template_variables) {
        setVariables(initialValues.template_variables);
      }
    }
  }, [initialValues, form]);

  // 处理模板类型变化
  const handleTemplateTypeChange = (type: string) => {
    setTemplateType(type);
    // 清空模板内容，重新开始编辑
    form.setFieldsValue({
      template_content: {},
    });
  };

  // 添加变量
  const handleAddVariable = () => {
    const newVariable: TemplateVariable = {
      name: '',
      type: 'string',
      desc: '',
      required: false,
    };
    setVariables([...variables, newVariable]);
  };

  // 删除变量
  const handleDeleteVariable = (index: number) => {
    const newVariables = variables.filter((_, i) => i !== index);
    setVariables(newVariables);
  };

  // 更新变量
  const handleVariableChange = (index: number, field: keyof TemplateVariable, value: any) => {
    const newVariables = [...variables];
    newVariables[index] = { ...newVariables[index], [field]: value };
    setVariables(newVariables);
  };

  // 生成模板内容
  const generateTemplateContent = () => {
    const values = form.getFieldsValue();
    const content: any = {};

    // 根据模板类型生成对应的内容结构
    const config = channelConfigs[templateType as keyof typeof channelConfigs];
    if (config) {
      config.fields.forEach(field => {
        const fieldValue = values[`content_${field}`];
        if (fieldValue !== undefined) {
          content[field] = fieldValue;
        }
      });
    }

    return content;
  };

  // 保存模板
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const templateContent = generateTemplateContent();

      const templateData = {
        ...values,
        template_type: templateType,
        template_content: templateContent,
        template_variables: variables,
        template_status: values.template_status || 'draft',
        version: (initialValues?.version || 0) + 1,
      };

      if (onSave) {
        onSave(templateData);
      }
    } catch (error) {
      console.error('表单验证失败:', error);
      message.error('请检查表单填写是否正确');
    }
  };

  // 预览模板
  const handlePreview = () => {
    const values = form.getFieldsValue();
    const templateContent = generateTemplateContent();

    setPreviewData({
      ...values,
      template_type: templateType,
      template_content: templateContent,
      template_variables: variables,
    });

    if (onPreview) {
      onPreview({
        ...values,
        template_type: templateType,
        template_content: templateContent,
        template_variables: variables,
      });
    }
  };

  // 渲染基础信息标签页
  const renderBasicTab = () => (
    <div>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="template_name"
            label="模板名称"
            rules={[
              { required: true, message: '请输入模板名称' },
              { max: 100, message: '模板名称不能超过100个字符' },
            ]}
          >
            <Input placeholder="请输入模板名称" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="template_type"
            label="模板类型"
            rules={[{ required: true, message: '请选择模板类型' }]}
          >
            <Select
              placeholder="请选择模板类型"
              onChange={handleTemplateTypeChange}
              value={templateType}
            >
              {Object.entries(channelConfigs).map(([key, config]) => (
                <Option key={key} value={key}>
                  {config.icon} {config.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="applicable_scenario"
            label="适用场景"
            rules={[{ required: true, message: '请选择适用场景' }]}
          >
            <Select placeholder="请选择适用场景">
              {Object.entries(scenarioConfigs).map(([key, config]) => (
                <Option key={key} value={key}>
                  {config.icon} {config.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="template_status"
            label="模板状态"
            initialValue="draft"
          >
            <Select placeholder="请选择状态">
              <Option value="draft">草稿</Option>
              <Option value="enabled">启用</Option>
              <Option value="disabled">禁用</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        name="description"
        label="模板描述"
      >
        <TextArea
          rows={3}
          placeholder="请输入模板描述"
          maxLength={200}
          showCount
        />
      </Form.Item>
    </div>
  );

  // 渲染内容编辑标签页
  const renderContentTab = () => {
    const config = channelConfigs[templateType as keyof typeof channelConfigs];
    if (!config) return <div>请先选择模板类型</div>;

    return (
      <div>
        <Card size="small" style={{ marginBottom: 16 }}>
          <Text type="secondary">
            当前编辑: {config.icon} {config.name} 模板
          </Text>
        </Card>

        {config.fields.map(field => (
          <Form.Item
            key={field}
            name={`content_${field}`}
            label={field.charAt(0).toUpperCase() + field.slice(1)}
            rules={[
              {
                max: config.maxLength[field as keyof typeof config.maxLength] || 500,
                message: `内容不能超过${config.maxLength[field as keyof typeof config.maxLength] || 500}个字符`,
              },
            ]}
          >
            {field === 'content' || field === 'description' ? (
              <TextArea
                rows={4}
                placeholder={`请输入${field}`}
                showCount
                maxLength={config.maxLength[field as keyof typeof config.maxLength] || 500}
              />
            ) : (
              <Input
                placeholder={`请输入${field}`}
                maxLength={config.maxLength[field as keyof typeof config.maxLength] || 200}
              />
            )}
          </Form.Item>
        ))}
      </div>
    );
  };

  // 渲染变量管理标签页
  const renderVariablesTab = () => (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={handleAddVariable}
        >
          添加变量
        </Button>
      </div>

      {variables.map((variable, index) => (
        <Card key={index} size="small" style={{ marginBottom: 8 }}>
          <Row gutter={16} align="middle">
            <Col span={6}>
              <Input
                placeholder="变量名"
                value={variable.name}
                onChange={(e) => handleVariableChange(index, 'name', e.target.value)}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="类型"
                value={variable.type}
                onChange={(value) => handleVariableChange(index, 'type', value)}
              >
                {variableTypes.map(type => (
                  <Option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={6}>
              <Input
                placeholder="描述"
                value={variable.desc}
                onChange={(e) => handleVariableChange(index, 'desc', e.target.value)}
              />
            </Col>
            <Col span={3}>
              <Switch
                checked={variable.required}
                onChange={(checked) => handleVariableChange(index, 'required', checked)}
                checkedChildren="必填"
                unCheckedChildren="可选"
              />
            </Col>
            <Col span={3}>
              <Input
                placeholder="默认值"
                value={variable.defaultValue || ''}
                onChange={(e) => handleVariableChange(index, 'defaultValue', e.target.value)}
              />
            </Col>
            <Col span={2}>
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteVariable(index)}
              />
            </Col>
          </Row>
        </Card>
      ))}

      {variables.length === 0 && (
        <div style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
          暂无变量，点击上方按钮添加变量
        </div>
      )}
    </div>
  );

  // 渲染预览标签页
  const renderPreviewTab = () => (
    <div>
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={handlePreview}
          >
            生成预览
          </Button>
        </Space>
      </Card>

      {Object.keys(previewData).length > 0 && (
        <Card title="模板预览" size="small">
          <Row gutter={16}>
            <Col span={12}>
              <Text strong>基本信息:</Text>
              <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                {JSON.stringify({
                  template_name: previewData.template_name,
                  template_type: previewData.template_type,
                  applicable_scenario: previewData.applicable_scenario,
                  template_status: previewData.template_status,
                }, null, 2)}
              </pre>
            </Col>
            <Col span={12}>
              <Text strong>模板内容:</Text>
              <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                {JSON.stringify(previewData.template_content, null, 2)}
              </pre>
            </Col>
          </Row>

          {previewData.template_variables && previewData.template_variables.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <Text strong>模板变量:</Text>
              <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                {JSON.stringify(previewData.template_variables, null, 2)}
              </pre>
            </div>
          )}
        </Card>
      )}
    </div>
  );

  return (
    <Card title="通用模板编辑器" extra={<CodeOutlined />}>
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="基础信息" key="basic">
            {renderBasicTab()}
          </TabPane>
          <TabPane tab="内容编辑" key="content">
            {renderContentTab()}
          </TabPane>
          <TabPane tab="变量管理" key="variables">
            {renderVariablesTab()}
          </TabPane>
          <TabPane tab="预览" key="preview">
            {renderPreviewTab()}
          </TabPane>
        </Tabs>

        <Divider />

        <Space>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleSave}
          >
            保存模板
          </Button>
          <Button
            icon={<EyeOutlined />}
            onClick={handlePreview}
          >
            预览
          </Button>
          <Button onClick={onCancel}>
            取消
          </Button>
        </Space>
      </Form>
    </Card>
  );
};

export default UnifiedTemplateEditor;
