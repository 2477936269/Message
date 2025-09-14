// TemplateConverter.tsx - 模板转换器
// 用于将通用模板转换为特定渠道格式

import React from 'react';
import { Card, Typography, Space, Tag, Row, Col } from 'antd';
import { CodeOutlined, SyncOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

// 通用模板接口
interface UniversalTemplate {
  template_id: string;
  template_name: string;
  template_type: string;
  applicable_scenario: string;
  template_content: Record<string, any>;
  template_variables: Array<{
    name: string;
    type: string;
    desc: string;
    required: boolean;
    defaultValue?: string;
  }>;
  template_status: string;
  version: number;
}

// 渠道特定模板接口
interface ChannelTemplate {
  channelType: string;
  content: Record<string, any>;
  variables: string[];
  metadata: Record<string, any>;
}

// 转换结果接口
interface ConversionResult {
  success: boolean;
  channelTemplate: ChannelTemplate | null;
  errors: string[];
  warnings: string[];
}

// 模板转换器属性
interface TemplateConverterProps {
  universalTemplate: UniversalTemplate;
  targetChannel: string;
  variableValues?: Record<string, any>;
  onConversionComplete?: (result: ConversionResult) => void;
}

// 渠道转换器配置
const channelConverters = {
  wechat: {
    name: '微信',
    icon: '💬',
    convert: (template: UniversalTemplate, variables: Record<string, any>): ConversionResult => {
      const errors: string[] = [];
      const warnings: string[] = [];

      // 验证必需字段
      if (!template.template_content.title) {
        errors.push('微信模板缺少标题字段');
      }
      if (!template.template_content.content) {
        errors.push('微信模板缺少内容字段');
      }

      // 转换内容格式
      const content = {
        title: template.template_content.title || '',
        content: template.template_content.content || '',
        url: template.template_content.url || '',
        imageUrl: template.template_content.imageUrl || '',
      };

      // 处理变量替换
      const processedContent = processVariableReplacement(content, variables, template.template_variables);

      return {
        success: errors.length === 0,
        channelTemplate: {
          channelType: 'wechat',
          content: processedContent,
          variables: template.template_variables.map(v => v.name),
          metadata: {
            templateId: template.template_id,
            version: template.version,
            scenario: template.applicable_scenario,
          },
        },
        errors,
        warnings,
      };
    },
  },

  sms: {
    name: '短信',
    icon: '📱',
    convert: (template: UniversalTemplate, variables: Record<string, any>): ConversionResult => {
      const errors: string[] = [];
      const warnings: string[] = [];

      // 验证内容长度
      const content = template.template_content.content || '';
      if (content.length > 70) {
        warnings.push('短信内容超过70字符限制，可能被截断');
      }

      // 转换内容格式
      const smsContent = {
        signature: template.template_content.signature || '企业通知',
        content: content,
        shortUrl: template.template_content.shortUrl || '',
      };

      // 处理变量替换
      const processedContent = processVariableReplacement(smsContent, variables, template.template_variables);

      return {
        success: errors.length === 0,
        channelTemplate: {
          channelType: 'sms',
          content: processedContent,
          variables: template.template_variables.map(v => v.name),
          metadata: {
            templateId: template.template_id,
            version: template.version,
            scenario: template.applicable_scenario,
          },
        },
        errors,
        warnings,
      };
    },
  },

  wecom: {
    name: '企业微信',
    icon: '🏢',
    convert: (template: UniversalTemplate, variables: Record<string, any>): ConversionResult => {
      const errors: string[] = [];
      const warnings: string[] = [];

      // 验证必需字段
      if (!template.template_content.title) {
        errors.push('企业微信模板缺少标题字段');
      }
      if (!template.template_content.description) {
        errors.push('企业微信模板缺少描述字段');
      }

      // 转换内容格式
      const content = {
        title: template.template_content.title || '',
        description: template.template_content.description || '',
        url: template.template_content.url || '',
        btnText: template.template_content.btnText || '查看详情',
      };

      // 处理变量替换
      const processedContent = processVariableReplacement(content, variables, template.template_variables);

      return {
        success: errors.length === 0,
        channelTemplate: {
          channelType: 'wecom',
          content: processedContent,
          variables: template.template_variables.map(v => v.name),
          metadata: {
            templateId: template.template_id,
            version: template.version,
            scenario: template.applicable_scenario,
          },
        },
        errors,
        warnings,
      };
    },
  },

  dingtalk: {
    name: '钉钉',
    icon: '🔔',
    convert: (template: UniversalTemplate, variables: Record<string, any>): ConversionResult => {
      const errors: string[] = [];
      const warnings: string[] = [];

      // 验证必需字段
      if (!template.template_content.title) {
        errors.push('钉钉模板缺少标题字段');
      }
      if (!template.template_content.content) {
        errors.push('钉钉模板缺少内容字段');
      }

      // 转换内容格式
      const content = {
        title: template.template_content.title || '',
        content: template.template_content.content || '',
        url: template.template_content.url || '',
        actionCard: template.template_content.actionCard || {},
      };

      // 处理变量替换
      const processedContent = processVariableReplacement(content, variables, template.template_variables);

      return {
        success: errors.length === 0,
        channelTemplate: {
          channelType: 'dingtalk',
          content: processedContent,
          variables: template.template_variables.map(v => v.name),
          metadata: {
            templateId: template.template_id,
            version: template.version,
            scenario: template.applicable_scenario,
          },
        },
        errors,
        warnings,
      };
    },
  },
};

// 处理变量替换
const processVariableReplacement = (
  content: Record<string, any>,
  variables: Record<string, any>,
  templateVariables: UniversalTemplate['template_variables']
): Record<string, any> => {
  const processedContent = { ...content };

  // 遍历所有内容字段
  Object.keys(processedContent).forEach(key => {
    let fieldValue = processedContent[key];

    if (typeof fieldValue === 'string') {
      // 处理不同渠道的变量语法
      templateVariables.forEach(variable => {
        const varName = variable.name;
        const varValue = variables[varName] || variable.defaultValue || `{{${varName}}}`;

        // 微信变量语法: {{变量名}}
        fieldValue = fieldValue.replace(new RegExp(`{{${varName}}}`, 'g'), varValue);

        // 短信变量语法: ${变量名}
        fieldValue = fieldValue.replace(new RegExp(`\\$\\{${varName}\\}`, 'g'), varValue);

        // 钉钉变量语法: {变量名}
        fieldValue = fieldValue.replace(new RegExp(`\\{${varName}\\}`, 'g'), varValue);
      });

      processedContent[key] = fieldValue;
    }
  });

  return processedContent;
};

// 模板转换器组件
const TemplateConverter: React.FC<TemplateConverterProps> = ({
  universalTemplate,
  targetChannel,
  variableValues = {},
  onConversionComplete,
}) => {
  // 执行转换
  const performConversion = (): ConversionResult => {
    const converter = channelConverters[targetChannel as keyof typeof channelConverters];

    if (!converter) {
      return {
        success: false,
        channelTemplate: null,
        errors: [`不支持的渠道类型: ${targetChannel}`],
        warnings: [],
      };
    }

    return converter.convert(universalTemplate, variableValues);
  };

  const conversionResult = performConversion();

  // 通知转换完成
  React.useEffect(() => {
    if (onConversionComplete) {
      onConversionComplete(conversionResult);
    }
  }, [conversionResult, onConversionComplete]);

  return (
    <Card title="模板转换器" extra={<SyncOutlined />}>
      <Space direction="vertical" style={{ width: '100%' }}>
        {/* 转换信息 */}
        <Row gutter={16}>
          <Col span={12}>
            <Text strong>源模板:</Text>
            <br />
            <Text>{universalTemplate.template_name}</Text>
            <br />
            <Tag color="blue">{universalTemplate.template_type}</Tag>
          </Col>
          <Col span={12}>
            <Text strong>目标渠道:</Text>
            <br />
            <Tag color="green">
              {channelConverters[targetChannel as keyof typeof channelConverters]?.icon}
              {channelConverters[targetChannel as keyof typeof channelConverters]?.name}
            </Tag>
          </Col>
        </Row>

        {/* 转换状态 */}
        <Card size="small" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Text strong>转换状态:</Text>
              <br />
              <Tag color={conversionResult.success ? 'green' : 'red'}>
                {conversionResult.success ? '成功' : '失败'}
              </Tag>
            </Col>
            <Col span={8}>
              <Text strong>错误数量:</Text>
              <br />
              <Tag color={conversionResult.errors.length > 0 ? 'red' : 'green'}>
                {conversionResult.errors.length}
              </Tag>
            </Col>
            <Col span={8}>
              <Text strong>警告数量:</Text>
              <br />
              <Tag color={conversionResult.warnings.length > 0 ? 'orange' : 'green'}>
                {conversionResult.warnings.length}
              </Tag>
            </Col>
          </Row>
        </Card>

        {/* 错误信息 */}
        {conversionResult.errors.length > 0 && (
          <Card title="转换错误" size="small" style={{ borderColor: '#ff4d4f' }}>
            <ul style={{ color: '#ff4d4f', margin: 0, paddingLeft: 20 }}>
              {conversionResult.errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </Card>
        )}

        {/* 警告信息 */}
        {conversionResult.warnings.length > 0 && (
          <Card title="转换警告" size="small" style={{ borderColor: '#faad14' }}>
            <ul style={{ color: '#faad14', margin: 0, paddingLeft: 20 }}>
              {conversionResult.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </Card>
        )}

        {/* 转换结果 */}
        {conversionResult.success && conversionResult.channelTemplate && (
          <Card title="转换结果" size="small">
            <Row gutter={16}>
              <Col span={12}>
                <Text strong>渠道类型:</Text>
                <br />
                <Text>{conversionResult.channelTemplate.channelType}</Text>
              </Col>
              <Col span={12}>
                <Text strong>变量数量:</Text>
                <br />
                <Text>{conversionResult.channelTemplate.variables.length}</Text>
              </Col>
            </Row>

            <div style={{ marginTop: 16 }}>
              <Text strong>转换后内容:</Text>
              <pre style={{
                background: '#f5f5f5',
                padding: 12,
                borderRadius: 4,
                fontSize: '12px',
                maxHeight: '200px',
                overflow: 'auto'
              }}>
                {JSON.stringify(conversionResult.channelTemplate.content, null, 2)}
              </pre>
            </div>

            <div style={{ marginTop: 16 }}>
              <Text strong>元数据:</Text>
              <pre style={{
                background: '#f0f8ff',
                padding: 8,
                borderRadius: 4,
                fontSize: '12px'
              }}>
                {JSON.stringify(conversionResult.channelTemplate.metadata, null, 2)}
              </pre>
            </div>
          </Card>
        )}
      </Space>
    </Card>
  );
};

export default TemplateConverter;
