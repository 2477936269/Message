import React from 'react';
import { Modal, Typography, Divider, Input } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { MessageTemplate } from '../../../service/templateService';

const { Text,  } = Typography;
const { TextArea } = Input;

interface TemplatePreviewModalProps {
  visible: boolean;
  template: MessageTemplate | null;
  onCancel: () => void;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  visible,
  template,
  onCancel,
}) => {
  if (!template) return null;

  // 获取模板类型名称
  const getTemplateTypeName = (type: string): string => {
    const typeMap: Record<string, string> = {
      sms: '短信',
      wechat: '微信',
      wecom: '企业微信',
      dingtalk: '钉钉',
      multi: '多类型适配'
    };
    return typeMap[type] || type;
  };

  // 渲染短信模板内容预览
  const renderSmsPreview = () => {
    const smsContent = template.template_content.sms || '';
    if (!smsContent) {
      return (
        <div style={{
          textAlign: 'center',
          color: '#999',
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暂无短信内容
        </div>
      );
    }

    return (
      <div style={{ marginBottom: 16 }}>
        <div style={{
          fontSize: '13px',
          fontWeight: '500',
          color: '#333',
          marginBottom: '8px'
        }}>
          短信内容：
        </div>
        <TextArea
          value={smsContent}
          rows={4}
          readOnly
          style={{
            backgroundColor: '#fafafa',
            border: '1px solid #d9d9d9',
            fontFamily: 'monospace'
          }}
        />
        <div style={{ marginTop: 4 }}>
          <Text type="secondary">
            字符数：{smsContent.length}
            {smsContent.length > 70 && (
              <Text type="warning"> (超过70字符限制)</Text>
            )}
          </Text>
        </div>
      </div>
    );
  };

  // 渲染微信模板内容预览
  const renderWechatPreview = () => {
    const wechatContent = template.template_content.wechat;
    if (!wechatContent || (!wechatContent.title && !wechatContent.content && !wechatContent.url)) {
      return (
        <div style={{
          textAlign: 'center',
          color: '#999',
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暂无微信内容
        </div>
      );
    }

    return (
      <>
        {wechatContent.title && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              微信标题：
            </div>
            <Input
              value={wechatContent.title}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {wechatContent.content && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              微信内容：
            </div>
            <TextArea
              value={wechatContent.content}
              rows={3}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {wechatContent.url && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              跳转链接：
            </div>
            <Input
              value={wechatContent.url}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}
      </>
    );
  };

  // 渲染企业微信模板内容预览
  const renderWecomPreview = () => {
    const wecomContent = template.template_content.wecom;
    if (!wecomContent || (!wecomContent.title && !wecomContent.content && !wecomContent.url)) {
      return (
        <div style={{
          textAlign: 'center',
          color: '#999',
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暂无企业微信内容
        </div>
      );
    }

    return (
      <>
        {wecomContent.title && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              企业微信标题：
            </div>
            <Input
              value={wecomContent.title}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {wecomContent.content && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              企业微信内容：
            </div>
            <TextArea
              value={wecomContent.content}
              rows={3}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {wecomContent.url && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              跳转链接：
            </div>
            <Input
              value={wecomContent.url}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}
      </>
    );
  };

  // 渲染钉钉模板内容预览
  const renderDingtalkPreview = () => {
    const dingtalkContent = template.template_content.dingtalk;
    if (!dingtalkContent || (!dingtalkContent.title && !dingtalkContent.content && !dingtalkContent.url)) {
      return (
        <div style={{
          textAlign: 'center',
          color: '#999',
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暂无钉钉内容
        </div>
      );
    }

    return (
      <>
        {dingtalkContent.title && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              钉钉标题：
            </div>
            <Input
              value={dingtalkContent.title}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {dingtalkContent.content && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              钉钉内容：
            </div>
            <TextArea
              value={dingtalkContent.content}
              rows={3}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {dingtalkContent.url && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              跳转链接：
            </div>
            <Input
              value={dingtalkContent.url}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}
      </>
    );
  };

  // 渲染邮件模板内容预览
  const renderEmailPreview = () => {
    const emailContent = template.template_content.email || '';
    if (!emailContent) {
      return (
        <div style={{
          textAlign: 'center',
          color: '#999',
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暂无邮件内容
        </div>
      );
    }

    return (
      <div style={{ marginBottom: 16 }}>
        <div style={{
          fontSize: '13px',
          fontWeight: '500',
          color: '#333',
          marginBottom: '8px'
        }}>
          邮件内容：
        </div>
        <TextArea
          value={emailContent}
          rows={6}
          readOnly
          style={{
            backgroundColor: '#fafafa',
            border: '1px solid #d9d9d9',
            fontFamily: 'monospace'
          }}
        />
        <div style={{ marginTop: 4 }}>
          <Text type="secondary">
            字符数：{emailContent.length}
          </Text>
        </div>
      </div>
    );
  };

  // 渲染多类型模板内容预览
  const renderMultiPreview = () => {
    const hasTitle = template.template_content.title;
    const hasContent = template.template_content.content;
    const hasSender = template.template_content.sender;
    const hasRecipient = template.template_content.recipient;

    if (!hasTitle && !hasContent && !hasSender && !hasRecipient) {
      return (
        <div style={{
          textAlign: 'center',
          color: '#999',
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暂无多类型内容
        </div>
      );
    }

    return (
      <>
        {hasTitle && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              消息标题：
            </div>
            <Input
              value={template.template_content.title}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {hasContent && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              消息内容：
            </div>
            <TextArea
              value={template.template_content.content}
              rows={4}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {hasSender && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              发送方：
            </div>
            <Input
              value={template.template_content.sender}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}

        {hasRecipient && (
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              marginBottom: '8px'
            }}>
              接收方：
            </div>
            <Input
              value={template.template_content.recipient}
              readOnly
              style={{
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        )}
      </>
    );
  };



  // 根据模板类型渲染对应的内容预览
  const renderTemplateContentPreview = () => {
    switch (template.template_type) {
      case 'sms':
        return renderSmsPreview();
      case 'wechat':
        return renderWechatPreview();
      case 'wecom':
        return renderWecomPreview();
      case 'dingtalk':
        return renderDingtalkPreview();
      case 'email':
        return renderEmailPreview();

      case 'multi':
        return renderMultiPreview();
      default:
        // 如果模板类型未知，根据实际内容判断类型
        if (template.template_content.sms) {
          return renderSmsPreview();
        } else if (template.template_content.email) {
          return renderEmailPreview();
        } else if (template.template_content.wechat) {
          return renderWechatPreview();
        } else if (template.template_content.wecom) {
          return renderWecomPreview();
        } else if (template.template_content.dingtalk) {
          return renderDingtalkPreview();
        } else if (template.template_content.title || template.template_content.content) {
          return renderMultiPreview();
        } else {
          return (
            <div style={{
              textAlign: 'center',
              color: '#999',
              padding: '40px 0',
              fontSize: '14px'
            }}>
              暂无模板内容
            </div>
          );
        }
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <EyeOutlined />
          <span>模板内容预览</span>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
      style={{ backgroundColor: '#fff' }}
      styles={{ body: { backgroundColor: '#fff', padding: '24px' } }}
      destroyOnHidden
    >
      <div style={{ backgroundColor: '#fff' }}>
        {/* 模板内容分组 */}
        <Divider orientation="left" style={{ marginTop: 0, marginBottom: 24 }}>
          <span style={{ fontWeight: 'bold', fontSize: '16px' }}>
            {getTemplateTypeName(template.template_type)}模板内容
          </span>
        </Divider>

        {renderTemplateContentPreview()}
      </div>
    </Modal>
  );
};

export default TemplatePreviewModal;
