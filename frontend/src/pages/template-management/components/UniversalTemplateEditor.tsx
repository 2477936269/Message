import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Space,
  Divider,
  Row,
  Col,
  Tag,
  InputNumber,
  Switch,
  message,
  Tabs,
  Typography,
  Tooltip,
  Modal,
  Table,
  Badge,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  CodeOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
  LinkOutlined,
  FontSizeOutlined,
  BoldOutlined,
  ItalicOutlined,
} from '@ant-design/icons';
import type { FormInstance } from 'antd/es/form';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;


// 模板类型定义
export interface TemplateType {
  value: string;
  label: string;
  icon: string;
  features: string[];
  maxLength?: number;
  supportsRichText: boolean;
  supportsLink: boolean;
  supportsCard: boolean;
}

// 信息源字段定义
export interface InfoSourceField {
  path: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'url' | 'object';
  description: string;
  example: any;
}

// 变量映射定义
export interface VariableMapping {
  sourcePath: string;
  variableName: string;
  displayName: string;
  type: 'text' | 'number' | 'date' | 'link';
  description: string;
}

// 模板内容定义
export interface TemplateContent {
  type: string;
  content: string;
  style?: Record<string, any>;
  variables?: VariableMapping[];
}

// 通用模板编辑器属性
export interface UniversalTemplateEditorProps {
  initialValues?: any;
  onSave?: (template: any) => void;
  onCancel?: () => void;
  loading?: boolean;
}

// 模板类型配置
const TEMPLATE_TYPES: TemplateType[] = [
  {
    value: 'wechat',
    label: '微信',
    icon: '💬',
    features: ['富文本', '链接跳转', '小程序'],
    maxLength: 2000,
    supportsRichText: true,
    supportsLink: true,
    supportsCard: false,
  },
  {
    value: 'sms',
    label: '短信',
    icon: '📱',
    features: ['纯文本', '签名'],
    maxLength: 70,
    supportsRichText: false,
    supportsLink: false,
    supportsCard: false,
  },
  {
    value: 'wecom',
    label: '企业微信',
    icon: '🏢',
    features: ['富文本', '卡片布局', '按钮'],
    maxLength: 5000,
    supportsRichText: true,
    supportsLink: true,
    supportsCard: true,
  },
  {
    value: 'dingtalk',
    label: '钉钉',
    icon: '🔔',
    features: ['富文本', '卡片布局', '按钮'],
    maxLength: 3000,
    supportsRichText: true,
    supportsLink: true,
    supportsCard: true,
  },
];

// 信息源字段配置
const INFO_SOURCE_FIELDS: InfoSourceField[] = [
  // from 字段
  {
    path: 'from',
    label: '消息来源',
    type: 'string',
    description: '消息来源（系统/业务模块）',
    example: '订单系统',
  },
  // sender 字段
  {
    path: 'sender',
    label: '发送者',
    type: 'string',
    description: '发送者（个人/组织）',
    example: '张三（客服）',
  },
  // receiver 字段
  {
    path: 'receiver.id',
    label: '接收者ID',
    type: 'number',
    description: '接收者用户ID',
    example: 123,
  },
  {
    path: 'receiver.name',
    label: '接收者姓名',
    type: 'string',
    description: '接收者姓名',
    example: '李四',
  },
  {
    path: 'receiver.channel',
    label: '接收者渠道',
    type: 'string',
    description: '接收者默认渠道偏好',
    example: 'wechat',
  },
  // content 字段
  {
    path: 'content.orderId',
    label: '订单号',
    type: 'string',
    description: '订单编号',
    example: 'OD12345',
  },
  {
    path: 'content.amount',
    label: '金额',
    type: 'number',
    description: '订单金额',
    example: 999.99,
  },
  {
    path: 'content.time',
    label: '时间',
    type: 'date',
    description: '订单时间',
    example: '2024-08-14 15:30:00',
  },
  {
    path: 'content.url',
    label: '链接',
    type: 'url',
    description: '跳转链接',
    example: 'https://example.com/order/123',
  },
];

const UniversalTemplateEditor: React.FC<UniversalTemplateEditorProps> = ({
  initialValues,
  onSave,
  onCancel,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [selectedTemplateType, setSelectedTemplateType] = useState<string>('');
  const [variableMappings, setVariableMappings] = useState<VariableMapping[]>([]);
  const [previewData, setPreviewData] = useState<any>({});
  const [previewVisible, setPreviewVisible] = useState(false);
  const [mappingModalVisible, setMappingModalVisible] = useState(false);
  const [editingMapping, setEditingMapping] = useState<VariableMapping | null>(null);

  // 初始化表单数据
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
      setSelectedTemplateType(initialValues.template_type || '');
      setVariableMappings(initialValues.variable_mapping || []);
    }
  }, [initialValues, form]);

  // 获取当前模板类型配置
  const getCurrentTemplateType = useCallback(() => {
    return TEMPLATE_TYPES.find(type => type.value === selectedTemplateType);
  }, [selectedTemplateType]);

  // 添加变量映射
  const handleAddVariableMapping = useCallback(() => {
    setEditingMapping(null);
    setMappingModalVisible(true);
  }, []);

  // 编辑变量映射
  const handleEditVariableMapping = useCallback((mapping: VariableMapping) => {
    setEditingMapping(mapping);
    setMappingModalVisible(true);
  }, []);

  // 删除变量映射
  const handleDeleteVariableMapping = useCallback((index: number) => {
    const newMappings = [...variableMappings];
    newMappings.splice(index, 1);
    setVariableMappings(newMappings);
  }, [variableMappings]);

  // 保存变量映射
  const handleSaveVariableMapping = useCallback((mapping: VariableMapping) => {
    if (editingMapping) {
      // 编辑现有映射
      const index = variableMappings.findIndex(m => m.sourcePath === editingMapping.sourcePath);
      if (index !== -1) {
        const newMappings = [...variableMappings];
        newMappings[index] = mapping;
        setVariableMappings(newMappings);
      }
    } else {
      // 添加新映射
      setVariableMappings([...variableMappings, mapping]);
    }
    setMappingModalVisible(false);
    setEditingMapping(null);
  }, [editingMapping, variableMappings]);

  // 生成预览数据
  const generatePreviewData = useCallback(() => {
    const data: any = {
      from: '订单系统',
      sender: '秋果酒店官方',
      receiver: {
        id: 123,
        name: '李四',
        channel: selectedTemplateType,
      },
      content: {
        orderId: 'OD12345',
        amount: 999.99,
        time: '2024-08-14 15:30:00',
        url: 'https://example.com/order/123',
      },
    };
    setPreviewData(data);
  }, [selectedTemplateType]);

  // 预览模板
  const handlePreview = useCallback(() => {
    generatePreviewData();
    setPreviewVisible(true);
  }, [generatePreviewData]);

  // 渲染模板内容
  const renderTemplateContent = useCallback((content: string, data: any) => {
    let renderedContent = content;

    // 替换变量
    variableMappings.forEach(mapping => {
      const value = getNestedValue(data, mapping.sourcePath);
      const placeholder = `{{${mapping.variableName}}}`;
      renderedContent = renderedContent.replace(new RegExp(placeholder, 'g'), String(value || ''));
    });

    return renderedContent;
  }, [variableMappings]);

  // 获取嵌套对象值
  const getNestedValue = (obj: any, path: string) => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  // 提交表单
  const handleSubmit = useCallback(async () => {
    try {
      const values = await form.validateFields();

      const templateData = {
        ...values,
        variable_mapping: variableMappings,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      onSave?.(templateData);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  }, [form, variableMappings, onSave]);

  // 变量映射表格列定义
  const mappingColumns = [
    {
      title: '信息源字段',
      dataIndex: 'sourcePath',
      key: 'sourcePath',
      render: (path: string) => {
        const field = INFO_SOURCE_FIELDS.find(f => f.path === path);
        return (
          <div>
            <Text strong>{field?.label}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: '12px' }}>{path}</Text>
          </div>
        );
      },
    },
    {
      title: '变量名',
      dataIndex: 'variableName',
      key: 'variableName',
      render: (name: string) => <Tag color="blue">{`{{${name}}}`}</Tag>,
    },
    {
      title: '显示名称',
      dataIndex: 'displayName',
      key: 'displayName',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const colorMap: Record<string, string> = {
          text: 'green',
          number: 'blue',
          date: 'orange',
          link: 'purple',
        };
        return <Tag color={colorMap[type]}>{type}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: VariableMapping, index: number) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditVariableMapping(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteVariableMapping(index)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const currentTemplateType = getCurrentTemplateType();

  return (
    <div style={{ padding: '24px', backgroundColor: '#001529', minHeight: '100vh' }}>
      <Card
        title={
          <div style={{ color: '#fff' }}>
            <Title level={3} style={{ color: '#fff', margin: 0 }}>
              {initialValues ? '编辑模板' : '新建模板'}
            </Title>
            <Text type="secondary" style={{ color: '#8c8c8c' }}>
              通用模板编辑器 - 支持多类型模板自动适配
            </Text>
          </div>
        }
        style={{ backgroundColor: '#001529', border: '1px solid #1890ff' }}
        styles={{
          body: { backgroundColor: '#001529' }
        }}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ color: '#fff' }}
        >
          {/* 模板基础配置区 */}
          <Card
            title="模板基础配置"
            size="small"
            style={{ backgroundColor: '#002140', border: '1px solid #1890ff', marginBottom: 16 }}
            styles={{
              header: { backgroundColor: '#002140', color: '#fff', borderBottom: '1px solid #1890ff' },
              body: { backgroundColor: '#002140' }
            }}
          >
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="template_name"
                  label="模板名称"
                  rules={[{ required: true, message: '请输入模板名称' }]}
                >
                  <Input placeholder="如：订单支付成功通知" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="template_type"
                  label="模板类型"
                  rules={[{ required: true, message: '请选择模板类型' }]}
                >
                  <Select
                    placeholder="请选择模板类型"
                    onChange={setSelectedTemplateType}
                    optionLabelProp="label"
                  >
                    {TEMPLATE_TYPES.map(type => (
                      <Option key={type.value} value={type.value} label={type.label}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ marginRight: 8 }}>{type.icon}</span>
                          <span>{type.label}</span>
                          <div style={{ marginLeft: 'auto' }}>
                            {type.features.map(feature => (
                              <Tag key={feature} style={{ marginLeft: 4 }}>
                                {feature}
                              </Tag>
                            ))}
                          </div>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="scenario_tags"
                  label="适用场景"
                  rules={[{ required: true, message: '请选择适用场景' }]}
                >
                  <Select
                    mode="multiple"
                    placeholder="请选择适用场景"
                    options={[
                      { value: 'system', label: '系统通知' },
                      { value: 'marketing', label: '营销消息' },
                      { value: 'verify', label: '验证码' },
                      { value: 'order', label: '订单通知' },
                      { value: 'alert', label: '系统告警' },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="channel_id"
                  label="关联通道"
                >
                  <Select
                    placeholder="请选择关联通道"
                    allowClear
                    showSearch
                    optionFilterProp="children"
                  >
                    <Option value="1">阿里云短信通道</Option>
                    <Option value="2">腾讯云短信通道</Option>
                    <Option value="3">企业微信通道</Option>
                    <Option value="4">钉钉通道</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="status"
                  label="模板状态"
                  initialValue="enabled"
                >
                  <Select>
                    <Option value="enabled">启用</Option>
                    <Option value="disabled">禁用</Option>
                    <Option value="draft">草稿</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </Card>

          <Row gutter={16}>
            {/* 信息源映射区 */}
            <Col span={8}>
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>信息源映射</span>
                    <Button
                      type="primary"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={handleAddVariableMapping}
                    >
                      添加映射
                    </Button>
                  </div>
                }
                size="small"
                style={{ backgroundColor: '#002140', border: '1px solid #1890ff' }}
                styles={{
                  header: { backgroundColor: '#002140', color: '#fff', borderBottom: '1px solid #1890ff' },
                  body: { backgroundColor: '#002140' }
                }}
              >
                <div style={{ marginBottom: 16 }}>
                  <Text type="secondary" style={{ color: '#8c8c8c' }}>
                    配置信息源字段到模板变量的映射关系
                  </Text>
                </div>

                {variableMappings.length > 0 ? (
                  <Table
                    dataSource={variableMappings}
                    columns={mappingColumns}
                    pagination={false}
                    size="small"
                    rowKey="sourcePath"
                    style={{ backgroundColor: '#002140' }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#8c8c8c' }}>
                    <Text>暂无变量映射，请点击"添加映射"开始配置</Text>
                  </div>
                )}
              </Card>
            </Col>

            {/* 模板内容编辑区 */}
            <Col span={16}>
              <Card
                title="模板内容编辑"
                size="small"
                style={{ backgroundColor: '#002140', border: '1px solid #1890ff' }}
                styles={{
                  header: { backgroundColor: '#002140', color: '#fff', borderBottom: '1px solid #1890ff' },
                  body: { backgroundColor: '#002140' }
                }}
              >
                {selectedTemplateType ? (
                  <div>
                    <div style={{ marginBottom: 16 }}>
                      <Space>
                        <Text type="secondary" style={{ color: '#8c8c8c' }}>
                          当前类型：{currentTemplateType?.label}
                        </Text>
                        {currentTemplateType?.maxLength && (
                          <Text type="secondary" style={{ color: '#8c8c8c' }}>
                            最大长度：{currentTemplateType.maxLength}字符
                          </Text>
                        )}
                      </Space>
                    </div>

                    <Form.Item
                      name="content"
                      rules={[{ required: true, message: '请输入模板内容' }]}
                    >
                      <TextArea
                        rows={8}
                        placeholder={`请输入${currentTemplateType?.label}模板内容，使用 {{变量名}} 插入变量`}
                        maxLength={currentTemplateType?.maxLength}
                        showCount
                      />
                    </Form.Item>

                    {/* 样式配置（仅富文本模板支持） */}
                    {currentTemplateType?.supportsRichText && (
                      <div style={{ marginTop: 16 }}>
                        <Text strong style={{ color: '#fff' }}>样式配置</Text>
                        <div style={{ marginTop: 8 }}>
                          <Space wrap>
                            <Button size="small" icon={<BoldOutlined />}>加粗</Button>
                            <Button size="small" icon={<ItalicOutlined />}>斜体</Button>
                            <Button size="small" icon={<FontSizeOutlined />}>字体大小</Button>
                            {currentTemplateType?.supportsLink && (
                              <Button size="small" icon={<LinkOutlined />}>插入链接</Button>
                            )}
                          </Space>
                        </div>
                      </div>
                    )}

                    {/* 卡片布局配置（仅支持卡片的模板） */}
                    {currentTemplateType?.supportsCard && (
                      <div style={{ marginTop: 16 }}>
                        <Form.Item name="style_config" label="卡片样式">
                          <Input.Group compact>
                            <Form.Item name={['style_config', 'card_title']} noStyle>
                              <Input placeholder="卡片标题" style={{ width: '50%' }} />
                            </Form.Item>
                            <Form.Item name={['style_config', 'card_description']} noStyle>
                              <Input placeholder="卡片描述" style={{ width: '50%' }} />
                            </Form.Item>
                          </Input.Group>
                        </Form.Item>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#8c8c8c' }}>
                    <Text>请先选择模板类型</Text>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          {/* 预览区 */}
          <Card
            title="实时预览"
            size="small"
            style={{ backgroundColor: '#002140', border: '1px solid #1890ff', marginTop: 16 }}
            headStyle={{ backgroundColor: '#002140', color: '#fff', borderBottom: '1px solid #1890ff' }}
            styles={{body: { backgroundColor: '#002140' }}}
            extra={
              <Button type="primary" icon={<EyeOutlined />} onClick={handlePreview}>
                预览效果
              </Button>
            }
          >
            <div style={{ padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              <Text type="secondary" style={{ color: '#666' }}>
                预览区域将显示模板在目标渠道的最终效果
              </Text>
            </div>
          </Card>

          {/* 操作按钮 */}
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <Space size="large">
              <Button onClick={onCancel}>取消</Button>
              <Button type="primary" onClick={handleSubmit} loading={loading}>
                保存模板
              </Button>
            </Space>
          </div>
        </Form>
      </Card>

      {/* 变量映射编辑模态框 */}
      <VariableMappingModal
        visible={mappingModalVisible}
        editingMapping={editingMapping}
        infoSourceFields={INFO_SOURCE_FIELDS}
        onSave={handleSaveVariableMapping}
        onCancel={() => {
          setMappingModalVisible(false);
          setEditingMapping(null);
        }}
      />

      {/* 预览模态框 */}
      <PreviewModal
        visible={previewVisible}
        templateType={selectedTemplateType}
        content={form.getFieldValue('content')}
        variableMappings={variableMappings}
        previewData={previewData}
        onCancel={() => setPreviewVisible(false)}
      />
    </div>
  );
};

// 变量映射编辑模态框组件
interface VariableMappingModalProps {
  visible: boolean;
  editingMapping: VariableMapping | null;
  infoSourceFields: InfoSourceField[];
  onSave: (mapping: VariableMapping) => void;
  onCancel: () => void;
}

const VariableMappingModal: React.FC<VariableMappingModalProps> = ({
  visible,
  editingMapping,
  infoSourceFields,
  onSave,
  onCancel,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible && editingMapping) {
      form.setFieldsValue(editingMapping);
    } else if (visible) {
      form.resetFields();
    }
  }, [visible, editingMapping, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      onSave(values);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  return (
    <Modal
      title={editingMapping ? '编辑变量映射' : '添加变量映射'}
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="sourcePath"
          label="信息源字段"
          rules={[{ required: true, message: '请选择信息源字段' }]}
        >
          <Select placeholder="请选择信息源字段">
            {infoSourceFields.map(field => (
              <Option key={field.path} value={field.path}>
                <div>
                  <div>{field.label}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    {field.description} - 示例: {String(field.example)}
                  </div>
                </div>
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="variableName"
          label="变量名"
          rules={[{ required: true, message: '请输入变量名' }]}
        >
          <Input placeholder="如：订单号、用户名" />
        </Form.Item>

        <Form.Item
          name="displayName"
          label="显示名称"
          rules={[{ required: true, message: '请输入显示名称' }]}
        >
          <Input placeholder="如：订单编号、用户姓名" />
        </Form.Item>

        <Form.Item
          name="type"
          label="变量类型"
          rules={[{ required: true, message: '请选择变量类型' }]}
        >
          <Select placeholder="请选择变量类型">
            <Option value="text">文本</Option>
            <Option value="number">数字</Option>
            <Option value="date">日期</Option>
            <Option value="link">链接</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="description"
          label="描述"
        >
          <TextArea rows={2} placeholder="变量用途描述" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// 预览模态框组件
interface PreviewModalProps {
  visible: boolean;
  templateType: string;
  content: string;
  variableMappings: VariableMapping[];
  previewData: any;
  onCancel: () => void;
}

const PreviewModal: React.FC<PreviewModalProps> = ({
  visible,
  templateType,
  content,
  variableMappings,
  previewData,
  onCancel,
}) => {
  const currentTemplateType = TEMPLATE_TYPES.find(type => type.value === templateType);

  const renderPreviewContent = () => {
    if (!content) return <Text type="secondary">暂无内容</Text>;

    let renderedContent = content;

    // 替换变量
    variableMappings.forEach(mapping => {
      const value = getNestedValue(previewData, mapping.sourcePath);
      const placeholder = `{{${mapping.variableName}}}`;
      renderedContent = renderedContent.replace(new RegExp(placeholder, 'g'), String(value || ''));
    });

    return (
      <div style={{
        backgroundColor: '#f5f5f5',
        padding: 16,
        borderRadius: 8,
        border: '1px solid #d9d9d9'
      }}>
        <div style={{ marginBottom: 8 }}>
          <Text strong>预览效果：</Text>
        </div>
        <div style={{
          backgroundColor: '#fff',
          padding: 12,
          borderRadius: 4,
          minHeight: 60
        }}>
          {renderedContent}
        </div>
      </div>
    );
  };

  const getNestedValue = (obj: any, path: string) => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  return (
    <Modal
      title={`模板预览 - ${currentTemplateType?.label}`}
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      <div>
        <Card title="预览数据" size="small" style={{ marginBottom: 16 }}>
          <pre style={{
            backgroundColor: '#f5f5f5',
            padding: 12,
            borderRadius: 4,
            fontSize: '12px',
            maxHeight: 200,
            overflow: 'auto'
          }}>
            {JSON.stringify(previewData, null, 2)}
          </pre>
        </Card>

        <Card title="渲染结果" size="small">
          {renderPreviewContent()}
        </Card>
      </div>
    </Modal>
  );
};

export default UniversalTemplateEditor;
