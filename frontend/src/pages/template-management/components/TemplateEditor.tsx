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
  Modal,
  Row,
  Col,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  CodeOutlined,
} from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;

interface TemplateEditorProps {
  templateType: string;
  initialValues?: any;
  onChange?: (values: any) => void;
}

interface Variable {
  name: string;
  type: string;
  desc: string;
}

const TemplateEditor: React.FC<TemplateEditorProps> = ({
  templateType,
  initialValues,
  onChange,
}) => {
  const [form] = Form.useForm();
  const [variables, setVariables] = useState<Variable[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewContent, setPreviewContent] = useState<any>({});

  // 变量类型选项
  const variableTypes = [
    { value: 'string', label: '字符串' },
    { value: 'number', label: '数字' },
    { value: 'date', label: '日期' },
    { value: 'datetime', label: '日期时间' },
    { value: 'boolean', label: '布尔值' },
  ];

  // 初始化变量
  useEffect(() => {
    if (initialValues?.template_variables) {
      setVariables(initialValues.template_variables);
    }
  }, [initialValues]);

  // 添加变量
  const handleAddVariable = () => {
    const newVariable: Variable = {
      name: '',
      type: 'string',
      desc: '',
    };
    setVariables([...variables, newVariable]);
  };

  // 删除变量
  const handleDeleteVariable = (index: number) => {
    const newVariables = variables.filter((_, i) => i !== index);
    setVariables(newVariables);
  };

  // 更新变量
  const handleVariableChange = (index: number, field: keyof Variable, value: string) => {
    const newVariables = [...variables];
    newVariables[index] = { ...newVariables[index], [field]: value };
    setVariables(newVariables);
  };

  // 预览模板
  const handlePreview = () => {
    const values = form.getFieldsValue();
    const previewData = {
      ...values,
      template_variables: variables,
    };
    setPreviewContent(previewData);
    setPreviewVisible(true);
  };

  // 渲染微信模板编辑器
  const renderWechatEditor = () => (
    <Card title="微信模板编辑" size="small">
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="wechatTitle"
            label="模板标题"
            rules={[{ required: true, message: '请输入模板标题' }]}
          >
            <Input placeholder="请输入模板标题" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="wechatUrl" label="跳转链接">
            <Input placeholder="请输入跳转链接" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="content"
        label="模板内容"
        rules={[{ required: true, message: '请输入模板内容' }]}
      >
        <TextArea
          rows={6}
          placeholder="请输入模板内容，支持变量替换，如：{{变量名}}"
        />
      </Form.Item>
    </Card>
  );

  // 渲染短信模板编辑器
  const renderSmsEditor = () => (
    <Card title="短信模板编辑" size="small">
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="smsSignature"
            label="短信签名"
            rules={[{ required: true, message: '请输入短信签名' }]}
          >
            <Input placeholder="请输入短信签名" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="smsShortUrl" label="短链接">
            <Input placeholder="请输入短链接" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="content"
        label="短信内容"
        rules={[{ required: true, message: '请输入短信内容' }]}
      >
        <TextArea
          rows={4}
          placeholder="请输入短信内容，支持变量替换，如：${变量名}"
          maxLength={70}
          showCount
        />
      </Form.Item>
    </Card>
  );

  // 渲染企业微信模板编辑器
  const renderWecomEditor = () => (
    <Card title="企业微信模板编辑" size="small">
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="wecomTitle"
            label="卡片标题"
            rules={[{ required: true, message: '请输入卡片标题' }]}
          >
            <Input placeholder="请输入卡片标题" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="wecomUrl" label="跳转链接">
            <Input placeholder="请输入跳转链接" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="content"
        label="卡片描述"
        rules={[{ required: true, message: '请输入卡片描述' }]}
      >
        <TextArea
          rows={4}
          placeholder="请输入卡片描述，支持变量替换，如：${变量名}"
        />
      </Form.Item>
      <Form.Item name="wecomBtnText" label="按钮文本">
        <Input placeholder="请输入按钮文本" />
      </Form.Item>
    </Card>
  );

  // 渲染钉钉模板编辑器
  const renderDingtalkEditor = () => (
    <Card title="钉钉模板编辑" size="small">
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="dingtalkTitle"
            label="消息标题"
            rules={[{ required: true, message: '请输入消息标题' }]}
          >
            <Input placeholder="请输入消息标题" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="dingtalkUrl" label="跳转链接">
            <Input placeholder="请输入跳转链接" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="content"
        label="消息内容"
        rules={[{ required: true, message: '请输入消息内容' }]}
      >
        <TextArea
          rows={6}
          placeholder="请输入消息内容，支持变量替换，如：{变量名}"
        />
      </Form.Item>
    </Card>
  );

  // 渲染变量编辑器
  const renderVariableEditor = () => (
    <Card title="变量管理" size="small">
      <Space direction="vertical" style={{ width: '100%' }}>
        {variables.map((variable, index) => (
          <Row key={index} gutter={16} align="middle">
            <Col span={6}>
              <Input
                placeholder="变量名"
                value={variable.name}
                onChange={(e) => handleVariableChange(index, 'name', e.target.value)}
              />
            </Col>
            <Col span={4}>
              <Select
                value={variable.type}
                onChange={(value) => handleVariableChange(index, 'type', value)}
                style={{ width: '100%' }}
              >
                {variableTypes.map(type => (
                  <Option key={type.value} value={type.value}>
                    {type.label}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={10}>
              <Input
                placeholder="变量描述"
                value={variable.desc}
                onChange={(e) => handleVariableChange(index, 'desc', e.target.value)}
              />
            </Col>
            <Col span={4}>
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteVariable(index)}
              />
            </Col>
          </Row>
        ))}
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={handleAddVariable}
          style={{ width: '100%' }}
        >
          添加变量
        </Button>
      </Space>
    </Card>
  );

  // 渲染预览内容
  const renderPreview = () => {
    const { content, wechatTitle, wecomTitle, dingtalkTitle, smsSignature } = previewContent;

    // 构建items数组
    const items = [];

    if (templateType === 'wechat') {
      items.push({
        key: 'wechat',
        label: '微信预览',
        children: (
          <Card size="small">
            <div><strong>标题:</strong> {wechatTitle}</div>
            <div style={{ marginTop: 8 }}>
              <strong>内容:</strong> {content}
            </div>
          </Card>
        )
      });
    }

    if (templateType === 'sms') {
      items.push({
        key: 'sms',
        label: '短信预览',
        children: (
          <Card size="small">
            <div style={{ fontFamily: 'monospace' }}>
              【{smsSignature}】{content}
            </div>
          </Card>
        )
      });
    }

    if (templateType === 'wecom') {
      items.push({
        key: 'wecom',
        label: '企业微信预览',
        children: (
          <Card size="small">
            <div><strong>标题:</strong> {wecomTitle}</div>
            <div style={{ marginTop: 8 }}>
              <strong>描述:</strong> {content}
            </div>
          </Card>
        )
      });
    }

    if (templateType === 'dingtalk') {
      items.push({
        key: 'dingtalk',
        label: '钉钉预览',
        children: (
          <Card size="small">
            <div><strong>标题:</strong> {dingtalkTitle}</div>
            <div style={{ marginTop: 8 }}>
              <strong>内容:</strong> {content}
            </div>
          </Card>
        )
      });
    }

    return (
      <div>
        <Tabs defaultActiveKey={templateType} items={items} />

        {variables.length > 0 && (
          <Card title="变量列表" size="small" style={{ marginTop: 16 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#fafafa' }}>
                  <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #f0f0f0' }}>变量名</th>
                  <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #f0f0f0' }}>类型</th>
                  <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #f0f0f0' }}>描述</th>
                </tr>
              </thead>
              <tbody>
                {variables.map((variable, index) => (
                  <tr key={index}>
                    <td style={{ padding: '8px', border: '1px solid #f0f0f0' }}>{variable.name}</td>
                    <td style={{ padding: '8px', border: '1px solid #f0f0f0' }}>
                      <Tag>{variable.type}</Tag>
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #f0f0f0' }}>{variable.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div>
      <Form form={form} layout="vertical" initialValues={initialValues}>
        {templateType === 'wechat' && renderWechatEditor()}
        {templateType === 'sms' && renderSmsEditor()}
        {templateType === 'wecom' && renderWecomEditor()}
        {templateType === 'dingtalk' && renderDingtalkEditor()}

        <Divider />

        {renderVariableEditor()}

        <Divider />

        <Space>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={handlePreview}
          >
            预览模板
          </Button>
          <Button
            icon={<CodeOutlined />}
            onClick={() => {
              const values = form.getFieldsValue();
              console.log('模板数据:', { ...values, template_variables: variables });
            }}
          >
            查看数据
          </Button>
        </Space>
      </Form>

      <Modal
        title="模板预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={800}
      >
        {renderPreview()}
      </Modal>
    </div>
  );
};

export default TemplateEditor;

