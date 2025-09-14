import React from 'react';
import { Modal, Card, Tabs, Tag, Space, Typography } from 'antd';
import { EyeOutlined } from '@ant-design/icons';


const { Text, Title } = Typography;

interface TemplatePreviewProps {
  visible: boolean;
  template?: any;
  onCancel: () => void;
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  visible,
  template,
  onCancel,
}) => {
  if (!template) return null;

  return (
    <Modal
      title="模板预览"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 基本信息 */}
          <div>
            <Title level={4}>基本信息</Title>
            <Space direction="vertical" size="small">
              <div>
                <Text strong>模板名称：</Text>
                <Text>{template.template_name}</Text>
              </div>
              <div>
                <Text strong>模板类型：</Text>
                <Tag color="blue">{template.template_type}</Tag>
              </div>
              <div>
                <Text strong>适用场景：</Text>
                <Text>{template.applicable_scenario}</Text>
              </div>
              <div>
                <Text strong>状态：</Text>
                <Tag color={template.template_status === 'enabled' ? 'green' : 'red'}>
                  {template.template_status === 'enabled' ? '启用' : '禁用'}
                </Tag>
              </div>
            </Space>
          </div>

          {/* 通道内容 */}
          {template.contents && template.contents.length > 0 && (
            <div>
              <Title level={4}>通道内容</Title>
              <Tabs
                defaultActiveKey="0"
                items={template.contents.map((content: any, index: number) => ({
                  key: index.toString(),
                  label: content.channelType,
                  children: (
                    <Card size="small">
                      <Space direction="vertical" size="small">
                        <div>
                          <Text strong>内容类型：</Text>
                          <Tag color="purple">{content.contentType}</Tag>
                        </div>
                        <div>
                          <Text strong>内容：</Text>
                          <div style={{
                            background: '#f5f5f5',
                            padding: '8px',
                            borderRadius: '4px',
                            whiteSpace: 'pre-wrap'
                          }}>
                            {content.content}
                          </div>
                        </div>
                        {content.signature && (
                          <div>
                            <Text strong>签名：</Text>
                            <Text>{content.signature}</Text>
                          </div>
                        )}
                        {content.jumpUrl && (
                          <div>
                            <Text strong>跳转链接：</Text>
                            <a href={content.jumpUrl} target="_blank" rel="noopener noreferrer">
                              {content.jumpUrl}
                            </a>
                          </div>
                        )}
                      </Space>
                    </Card>
                  )
                }))}
              />
            </div>
          )}

          {/* 变量定义 */}
          {template.variables && template.variables.length > 0 && (
            <div>
              <Title level={4}>变量定义</Title>
              <Space direction="vertical" size="small">
                {template.variables.map((variable: any, index: number) => (
                  <Card key={index} size="small">
                    <Space direction="vertical" size="small">
                      <div>
                        <Text strong>变量名：</Text>
                        <Tag color="orange">{variable.variableName}</Tag>
                      </div>
                      <div>
                        <Text strong>类型：</Text>
                        <Tag color="blue">{variable.variableType}</Tag>
                      </div>
                      <div>
                        <Text strong>描述：</Text>
                        <Text>{variable.description}</Text>
                      </div>
                      {variable.defaultValue && (
                        <div>
                          <Text strong>默认值：</Text>
                          <Text code>{variable.defaultValue}</Text>
                        </div>
                      )}
                      <div>
                        <Text strong>必填：</Text>
                        <Tag color={variable.isRequired ? 'red' : 'green'}>
                          {variable.isRequired ? '是' : '否'}
                        </Tag>
                      </div>
                    </Space>
                  </Card>
                ))}
              </Space>
            </div>
          )}
        </Space>
      </Card>
    </Modal>
  );
};

export default TemplatePreview;

