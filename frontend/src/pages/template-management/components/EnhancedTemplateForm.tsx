import { message } from '../../../utils/message';
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, Tabs, Divider, Tag,  } from 'antd';
import { SaveOutlined, PlusOutlined } from '@ant-design/icons';
import { MessageTemplate } from '../../../service/templateService';
// import  from '../../../service/variableLibraryService';
import { VariableLibrary } from '../../../service/variableLibraryService';
const { TextArea } = Input;
const { Option } = Select;

interface EnhancedTemplateFormProps {
  visible: boolean;
  template: MessageTemplate | null;
  onCancel: () => void;
  onSubmit: (values: any) => void;
}
// 模板内容接口 - 支持不同类型的模板
interface TemplateContent {
  title?: string;
  content: string;
  sender?: string;
  recipient?: string;
  // 短信特有字段
  signature?: string;
  // 邮件特有字段
  email_attachment?: string;
  // 微信特有字段
  wechat_title?: string;
  wechat_description?: string;
  wechat_url?: string;
  wechat_image?: string;
  // 企业微信特有字段
  wecom_title?: string;
  wecom_description?: string;
  wecom_url?: string;
  wecom_image?: string;
  // 钉钉特有字段
  dingtalk_title?: string;
  dingtalk_description?: string;
  dingtalk_url?: string;
  dingtalk_image?: string;
}
const EnhancedTemplateForm: React.FC<EnhancedTemplateFormProps> = ({
  visible,
  template,
  onCancel,
  onSubmit
}) => {
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('basic');
  const [templateType, setTemplateType] = useState<string>('');
  const [templateContent, setTemplateContent] = useState<TemplateContent>({
    content: ''
  });
  const [variables, setVariables] = useState<VariableLibrary[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (visible) {
      if (template) {
        // 编辑模式，填充表单
        const templateType = template.template_type || '';
        setTemplateType(templateType);
        // 设置模板内容
        if (template.template_content) {
          const content = template.template_content;
          const newContent: TemplateContent = { content: '' };
          // 根据模板类型处理不同的数据结构
          switch (template.template_type) {
            case 'sms':
              // 短信模板：从sms字段提取内容
              newContent.content = content.sms || '';
              newContent.signature = content.signature || '';
              newContent.sender = content.sender || '';
              break;
            case 'wechat':
              // 微信模板：从wechat对象提取内容
              if (content.wechat) {
                newContent.wechat_title = content.wechat.title || '';
                newContent.wechat_description = content.wechat.content || '';
                newContent.wechat_url = content.wechat.url || '';
              }
              newContent.sender = content.sender || '';
              break;
            case 'wecom':
              // 企业微信模板：从wecom对象提取内容
              if (content.wecom) {
                newContent.wecom_title = content.wecom.title || '';
                newContent.wecom_description = content.wecom.content || '';
                newContent.wecom_url = content.wecom.url || '';
              }
              newContent.sender = content.sender || '';
              break;
            case 'dingtalk':
              // 钉钉模板：从dingtalk对象提取内容
              if (content.dingtalk) {
                newContent.dingtalk_title = content.dingtalk.title || '';
                newContent.dingtalk_description = content.dingtalk.content || '';
                newContent.dingtalk_url = content.dingtalk.url || '';
              }
              newContent.sender = content.sender || '';
              break;
            case 'email':
              // 邮件模板：从email字段提取内容
              newContent.content = content.email || '';
              newContent.sender = content.sender || '';
              newContent.email_attachment = content.email_attachment || '';
              break;
            case 'multi':
              // 多类型模板：从各个字段提取内容
              newContent.title = content.title || '';
              newContent.content = content.content || '';
              newContent.sender = content.sender || '';
              newContent.recipient = content.recipient || '';
              break;
            default:
              // 默认处理：尝试从各种可能的字段提取
              newContent.content = content.content || content.sms || content.email || '';
              newContent.sender = content.sender || '';
              if (content.wechat) {
                newContent.wechat_title = content.wechat.title || '';
                newContent.wechat_description = content.wechat.content || '';
                newContent.wechat_url = content.wechat.url || '';
              }
              if (content.wecom) {
                newContent.wecom_title = content.wecom.title || '';
                newContent.wecom_description = content.wecom.content || '';
                newContent.wecom_url = content.wecom.url || '';
              }
              if (content.dingtalk) {
                newContent.dingtalk_title = content.dingtalk.title || '';
                newContent.dingtalk_description = content.dingtalk.content || '';
                newContent.dingtalk_url = content.dingtalk.url || '';
              }
              break;
          }
          setTemplateContent(newContent);
          // 设置表单字段值
          form.setFieldsValue({
            template_name: template.template_name || '',
            template_type: templateType,
            applicable_scenario: template.applicable_scenario || '',
            template_status: template.template_status || 'draft',
            // 根据模板类型设置对应的内容字段
            ...(template.template_type === 'sms' && {
              content: newContent.content,
              signature: newContent.signature,
              sender: newContent.sender
            }),
            ...(template.template_type === 'email' && {
              content: newContent.content,
              sender: newContent.sender,
              email_attachment: newContent.email_attachment
            }),
            ...(template.template_type === 'wechat' && {
              wechat_title: newContent.wechat_title,
              wechat_description: newContent.wechat_description,
              wechat_url: newContent.wechat_url,
              sender: newContent.sender
            }),
            ...(template.template_type === 'wecom' && {
              wecom_title: newContent.wecom_title,
              wecom_description: newContent.wecom_description,
              wecom_url: newContent.wecom_url,
              sender: newContent.sender
            }),
            ...(template.template_type === 'dingtalk' && {
              dingtalk_title: newContent.dingtalk_title,
              dingtalk_description: newContent.dingtalk_description,
              dingtalk_url: newContent.dingtalk_url,
              sender: newContent.sender
            }),
            ...(template.template_type === 'multi' && {
              title: newContent.title,
              content: newContent.content,
              sender: newContent.sender,
              recipient: newContent.recipient
            })
          });
        } else {
          setTemplateContent({ content: '' });
          form.setFieldsValue({
            template_name: template.template_name || '',
            template_type: templateType,
            applicable_scenario: template.applicable_scenario || '',
            template_status: template.template_status || 'draft'
          });
        }
      } else {
        // 新建模式，重置表单
        form.resetFields();
        setTemplateType('');
        setTemplateContent({ content: '' });
      }
      // 获取变量库数据
      fetchVariables();
    }
  }, [visible, template, form]);
  // 处理表单字段值变化
  const handleFormValuesChange = (changedValues: any, _allValues: any) => {
    // 同步表单值到 templateContent 状态
    setTemplateContent(prev => ({
      ...prev,
      ...changedValues
    }));
  };
  // 处理模板类型变化
  const handleTemplateTypeChange = (type: string) => {
    setTemplateType(type);
    // 根据类型重置模板内容
    const newContent: TemplateContent = { content: templateContent.content || '' };
    switch (type) {
      case 'sms':
        // 短信模板：需要内容、签名和发件人
        newContent.signature = templateContent.signature || '';
        newContent.sender = templateContent.sender || '';
        break;
      case 'email':
        // 邮件模板：需要内容、发件人和附件
        newContent.sender = templateContent.sender || '';
        newContent.email_attachment = templateContent.email_attachment || '';
        break;
      case 'wechat':
        // 微信模板：需要标题、描述、链接、图片和发件人
        newContent.wechat_title = templateContent.wechat_title || '';
        newContent.wechat_description = templateContent.wechat_description || '';
        newContent.wechat_url = templateContent.wechat_url || '';
        newContent.wechat_image = templateContent.wechat_image || '';
        newContent.sender = templateContent.sender || '';
        break;
      case 'wecom':
        // 企业微信模板：需要标题、描述、链接、图片和发件人
        newContent.wecom_title = templateContent.wecom_title || '';
        newContent.wecom_description = templateContent.wecom_description || '';
        newContent.wecom_url = templateContent.wecom_url || '';
        newContent.wecom_image = templateContent.wecom_image || '';
        newContent.sender = templateContent.sender || '';
        break;
      case 'dingtalk':
        // 钉钉模板：需要标题、描述、链接、图片和发件人
        newContent.dingtalk_title = templateContent.dingtalk_title || '';
        newContent.dingtalk_description = templateContent.dingtalk_description || '';
        newContent.dingtalk_url = templateContent.dingtalk_url || '';
        newContent.dingtalk_image = templateContent.dingtalk_image || '';
        newContent.sender = templateContent.sender || '';
        break;
      case 'multi':
        // 多类型适配：包含所有字段
        newContent.title = templateContent.title || '';
        newContent.sender = templateContent.sender || '';
        newContent.recipient = templateContent.recipient || '';
        newContent.signature = templateContent.signature || '';
        newContent.wechat_title = templateContent.wechat_title || '';
        newContent.wechat_description = templateContent.wechat_description || '';
        newContent.wechat_url = templateContent.wechat_url || '';
        newContent.wechat_image = templateContent.wechat_image || '';
        newContent.wecom_title = templateContent.wecom_title || '';
        newContent.wecom_description = templateContent.wecom_description || '';
        newContent.wecom_url = templateContent.wecom_url || '';
        newContent.wecom_image = templateContent.wecom_image || '';
        newContent.dingtalk_title = templateContent.dingtalk_title || '';
        newContent.dingtalk_description = templateContent.dingtalk_description || '';
        newContent.dingtalk_url = templateContent.dingtalk_url || '';
        newContent.dingtalk_image = templateContent.dingtalk_image || '';
        break;
    }
    setTemplateContent(newContent);
  };
  // 获取变量列表
  const fetchVariables = async () => {
    setLoading(true);
    try {
      // 标准化抽象变量库
      const mockVariables: VariableLibrary[] = [
        // 基础标识变量
        {
          variable_id: '1',
          variable_name: 'id',
          source_fields: ['id', 'memberId', 'userId', 'customerId', 'orderId', 'productId'],
          description: '通用标识符',
          data_type: 'string',
          example_value: '123456789',
          occurrence_count: 300,
          related_types: ['用户消息', '订单消息', '系统通知'],
          category: 'basic',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '2',
          variable_name: 'name',
          source_fields: ['name', 'memberName', 'userName', 'customerName', 'productName', 'orderName'],
          description: '通用名称',
          data_type: 'string',
          example_value: '张三',
          occurrence_count: 250,
          related_types: ['用户消息', '订单消息', '产品消息'],
          category: 'basic',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '3',
          variable_name: 'phone',
          source_fields: ['phone', 'mobile', 'telephone', 'contactPhone'],
          description: '通用手机号',
          data_type: 'string',
          example_value: '13800138000',
          occurrence_count: 180,
          related_types: ['用户消息', '验证码消息', '通知消息'],
          category: 'basic',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '4',
          variable_name: 'email',
          source_fields: ['email', 'mail', 'contactEmail'],
          description: '通用邮箱',
          data_type: 'string',
          example_value: 'user@example.com',
          occurrence_count: 120,
          related_types: ['用户消息', '邮件通知', '系统通知'],
          category: 'basic',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 时间变量
        {
          variable_id: '5',
          variable_name: 'createTime',
          source_fields: ['createTime', 'createdAt', 'registerTime', 'joinTime', 'startTime'],
          description: '创建时间',
          data_type: 'date',
          example_value: '2024-01-01 10:30:00',
          occurrence_count: 200,
          related_types: ['用户消息', '订单消息', '系统通知'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '6',
          variable_name: 'updateTime',
          source_fields: ['updateTime', 'updatedAt', 'modifyTime', 'lastUpdate'],
          description: '更新时间',
          data_type: 'date',
          example_value: '2024-01-15 14:30:00',
          occurrence_count: 150,
          related_types: ['用户消息', '订单消息', '系统通知'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '7',
          variable_name: 'expireTime',
          source_fields: ['expireTime', 'expirationDate', 'endTime', 'deadline', 'validUntil'],
          description: '过期时间',
          data_type: 'date',
          example_value: '2024-12-31 23:59:59',
          occurrence_count: 100,
          related_types: ['会员消息', '验证码消息', '活动消息'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '8',
          variable_name: 'currentTime',
          source_fields: ['currentTime', 'now', 'timestamp', 'serverTime'],
          description: '当前时间',
          data_type: 'date',
          example_value: '2024-01-20 15:30:45',
          occurrence_count: 80,
          related_types: ['系统通知', '时间通知'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 状态变量
        {
          variable_id: '9',
          variable_name: 'status',
          source_fields: ['status', 'state', 'condition', 'phase'],
          description: '通用状态',
          data_type: 'string',
          example_value: 'active',
          occurrence_count: 220,
          related_types: ['用户消息', '订单消息', '系统通知'],
          category: 'status',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '10',
          variable_name: 'level',
          source_fields: ['level', 'grade', 'tier', 'rank'],
          description: '等级',
          data_type: 'string',
          example_value: 'VIP',
          occurrence_count: 90,
          related_types: ['会员消息', '用户消息'],
          category: 'status',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '11',
          variable_name: 'type',
          source_fields: ['type', 'category', 'kind', 'classification'],
          description: '类型',
          data_type: 'string',
          example_value: 'premium',
          occurrence_count: 160,
          related_types: ['用户消息', '订单消息', '产品消息'],
          category: 'status',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 数值变量
        {
          variable_id: '12',
          variable_name: 'amount',
          source_fields: ['amount', 'price', 'cost', 'value', 'total'],
          description: '金额',
          data_type: 'number',
          example_value: '299.99',
          occurrence_count: 180,
          related_types: ['订单消息', '支付通知', '财务消息'],
          category: 'numeric',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '13',
          variable_name: 'quantity',
          source_fields: ['quantity', 'count', 'number', 'total'],
          description: '数量',
          data_type: 'number',
          example_value: '5',
          occurrence_count: 120,
          related_types: ['订单消息', '库存消息', '产品消息'],
          category: 'numeric',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '14',
          variable_name: 'points',
          source_fields: ['points', 'score', 'credits', 'balance'],
          description: '积分/分数',
          data_type: 'number',
          example_value: '1500',
          occurrence_count: 70,
          related_types: ['会员消息', '积分消息'],
          category: 'numeric',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '15',
          variable_name: 'discount',
          source_fields: ['discount', 'discountRate', 'rate', 'percentage'],
          description: '折扣率',
          data_type: 'number',
          example_value: '0.8',
          occurrence_count: 60,
          related_types: ['营销消息', '优惠通知'],
          category: 'numeric',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 验证变量
        {
          variable_id: '16',
          variable_name: 'code',
          source_fields: ['code', 'verificationCode', 'authCode', 'token'],
          description: '验证码',
          data_type: 'string',
          example_value: '123456',
          occurrence_count: 140,
          related_types: ['验证码消息', '安全通知'],
          category: 'verification',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '17',
          variable_name: 'valid',
          source_fields: ['valid', 'verified', 'authenticated', 'confirmed'],
          description: '验证状态',
          data_type: 'boolean',
          example_value: 'true',
          occurrence_count: 50,
          related_types: ['验证码消息', '安全通知'],
          category: 'verification',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 内容变量
        {
          variable_id: '18',
          variable_name: 'title',
          source_fields: ['title', 'subject', 'headline', 'name'],
          description: '标题',
          data_type: 'string',
          example_value: '订单确认通知',
          occurrence_count: 110,
          related_types: ['订单消息', '系统通知', '营销消息'],
          category: 'content',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '19',
          variable_name: 'content',
          source_fields: ['content', 'message', 'body', 'text', 'description'],
          description: '内容',
          data_type: 'string',
          example_value: '您的订单已确认',
          occurrence_count: 200,
          related_types: ['订单消息', '系统通知', '用户消息'],
          category: 'content',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '20',
          variable_name: 'description',
          source_fields: ['description', 'desc', 'detail', 'summary'],
          description: '描述',
          data_type: 'string',
          example_value: '订单详细信息',
          occurrence_count: 90,
          related_types: ['订单消息', '产品消息', '系统通知'],
          category: 'content',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 系统变量
        {
          variable_id: '21',
          variable_name: 'systemName',
          source_fields: ['systemName', 'appName', 'platformName', 'serviceName'],
          description: '系统名称',
          data_type: 'string',
          example_value: '消息管理系统',
          occurrence_count: 40,
          related_types: ['系统通知', '系统消息'],
          category: 'system',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '22',
          variable_name: 'companyName',
          source_fields: ['companyName', 'orgName', 'brandName', 'enterpriseName'],
          description: '公司名称',
          data_type: 'string',
          example_value: '某某科技有限公司',
          occurrence_count: 30,
          related_types: ['系统通知', '企业消息'],
          category: 'system',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 地址变量
        {
          variable_id: '23',
          variable_name: 'address',
          source_fields: ['address', 'location', 'addr', 'shippingAddress'],
          description: '地址',
          data_type: 'string',
          example_value: '北京市朝阳区xxx街道',
          occurrence_count: 60,
          related_types: ['订单消息', '用户消息'],
          category: 'address',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '24',
          variable_name: 'city',
          source_fields: ['city', 'town', 'region'],
          description: '城市',
          data_type: 'string',
          example_value: '北京',
          occurrence_count: 40,
          related_types: ['订单消息', '用户消息'],
          category: 'address',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // URL变量
        {
          variable_id: '25',
          variable_name: 'url',
          source_fields: ['url', 'link', 'href', 'website'],
          description: '链接地址',
          data_type: 'string',
          example_value: 'https://example.com',
          occurrence_count: 80,
          related_types: ['营销消息', '系统通知'],
          category: 'url',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '26',
          variable_name: 'imageUrl',
          source_fields: ['imageUrl', 'image', 'img', 'picture', 'photo'],
          description: '图片地址',
          data_type: 'string',
          example_value: 'https://example.com/image.jpg',
          occurrence_count: 50,
          related_types: ['营销消息', '产品消息'],
          category: 'url',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 数组变量
        {
          variable_id: '27',
          variable_name: 'tags',
          source_fields: ['tags', 'labels', 'categories', 'keywords'],
          description: '标签数组',
          data_type: 'array',
          example_value: '["VIP", "活跃用户"]',
          occurrence_count: 30,
          related_types: ['用户消息', '产品消息'],
          category: 'array',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '28',
          variable_name: 'benefits',
          source_fields: ['benefits', 'privileges', 'features', 'advantages'],
          description: '权益数组',
          data_type: 'array',
          example_value: '["免费配送", "专属客服"]',
          occurrence_count: 25,
          related_types: ['会员消息', '营销消息'],
          category: 'array',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 用户相关变量
        {
          variable_id: '29',
          variable_name: 'avatar',
          source_fields: ['avatar', 'profileImage', 'userImage', 'headImage'],
          description: '用户头像',
          data_type: 'string',
          example_value: 'https://example.com/avatar.jpg',
          occurrence_count: 45,
          related_types: ['用户消息', '个人资料'],
          category: 'user',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '30',
          variable_name: 'gender',
          source_fields: ['gender', 'sex'],
          description: '性别',
          data_type: 'string',
          example_value: '男',
          occurrence_count: 35,
          related_types: ['用户消息', '个人资料'],
          category: 'user',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '31',
          variable_name: 'age',
          source_fields: ['age', 'userAge'],
          description: '年龄',
          data_type: 'number',
          example_value: '25',
          occurrence_count: 20,
          related_types: ['用户消息', '个人资料'],
          category: 'user',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '32',
          variable_name: 'birthday',
          source_fields: ['birthday', 'birthDate', 'dateOfBirth'],
          description: '生日',
          data_type: 'date',
          example_value: '1999-01-01',
          occurrence_count: 25,
          related_types: ['用户消息', '生日祝福'],
          category: 'user',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '33',
          variable_name: 'occupation',
          source_fields: ['occupation', 'job', 'profession', 'work'],
          description: '职业',
          data_type: 'string',
          example_value: '软件工程师',
          occurrence_count: 15,
          related_types: ['用户消息', '个人资料'],
          category: 'user',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '34',
          variable_name: 'department',
          source_fields: ['department', 'dept', 'division', 'team'],
          description: '部门',
          data_type: 'string',
          example_value: '技术部',
          occurrence_count: 20,
          related_types: ['企业消息', '组织消息'],
          category: 'user',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 订单相关变量
        {
          variable_id: '35',
          variable_name: 'orderNumber',
          source_fields: ['orderNumber', 'orderNo', 'orderId', 'orderCode'],
          description: '订单号',
          data_type: 'string',
          example_value: 'ORD20240101001',
          occurrence_count: 95,
          related_types: ['订单消息', '支付通知'],
          category: 'order',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '36',
          variable_name: 'orderStatus',
          source_fields: ['orderStatus', 'orderState', 'status'],
          description: '订单状态',
          data_type: 'string',
          example_value: '已确认',
          occurrence_count: 85,
          related_types: ['订单消息', '状态通知'],
          category: 'order',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '37',
          variable_name: 'paymentMethod',
          source_fields: ['paymentMethod', 'payMethod', 'paymentType'],
          description: '支付方式',
          data_type: 'string',
          example_value: '支付宝',
          occurrence_count: 65,
          related_types: ['支付通知', '订单消息'],
          category: 'order',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '38',
          variable_name: 'shippingMethod',
          source_fields: ['shippingMethod', 'deliveryMethod', 'shipMethod'],
          description: '配送方式',
          data_type: 'string',
          example_value: '顺丰快递',
          occurrence_count: 55,
          related_types: ['物流通知', '订单消息'],
          category: 'order',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '39',
          variable_name: 'trackingNumber',
          source_fields: ['trackingNumber', 'trackingNo', 'logisticsNo'],
          description: '物流单号',
          data_type: 'string',
          example_value: 'SF1234567890',
          occurrence_count: 45,
          related_types: ['物流通知', '配送消息'],
          category: 'order',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 产品相关变量
        {
          variable_id: '40',
          variable_name: 'productId',
          source_fields: ['productId', 'productCode', 'itemId'],
          description: '产品ID',
          data_type: 'string',
          example_value: 'PROD001',
          occurrence_count: 75,
          related_types: ['产品消息', '库存通知'],
          category: 'product',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '41',
          variable_name: 'productName',
          source_fields: ['productName', 'itemName', 'goodsName'],
          description: '产品名称',
          data_type: 'string',
          example_value: 'iPhone 15 Pro',
          occurrence_count: 80,
          related_types: ['产品消息', '订单消息'],
          category: 'product',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '42',
          variable_name: 'productImage',
          source_fields: ['productImage', 'itemImage', 'goodsImage'],
          description: '产品图片',
          data_type: 'string',
          example_value: 'https://example.com/product.jpg',
          occurrence_count: 60,
          related_types: ['产品消息', '营销消息'],
          category: 'product',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '43',
          variable_name: 'productPrice',
          source_fields: ['productPrice', 'itemPrice', 'goodsPrice'],
          description: '产品价格',
          data_type: 'number',
          example_value: '8999.00',
          occurrence_count: 70,
          related_types: ['产品消息', '价格通知'],
          category: 'product',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '44',
          variable_name: 'productCategory',
          source_fields: ['productCategory', 'itemCategory', 'goodsCategory'],
          description: '产品分类',
          data_type: 'string',
          example_value: '电子产品',
          occurrence_count: 40,
          related_types: ['产品消息', '分类消息'],
          category: 'product',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 活动营销变量
        {
          variable_id: '45',
          variable_name: 'activityName',
          source_fields: ['activityName', 'eventName', 'campaignName'],
          description: '活动名称',
          data_type: 'string',
          example_value: '双11大促销',
          occurrence_count: 55,
          related_types: ['营销消息', '活动通知'],
          category: 'marketing',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '46',
          variable_name: 'activityTime',
          source_fields: ['activityTime', 'eventTime', 'campaignTime'],
          description: '活动时间',
          data_type: 'date',
          example_value: '2024-11-11 00:00:00',
          occurrence_count: 50,
          related_types: ['营销消息', '活动通知'],
          category: 'marketing',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '47',
          variable_name: 'couponCode',
          source_fields: ['couponCode', 'promoCode', 'discountCode'],
          description: '优惠券码',
          data_type: 'string',
          example_value: 'SAVE50',
          occurrence_count: 65,
          related_types: ['营销消息', '优惠通知'],
          category: 'marketing',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '48',
          variable_name: 'promotionName',
          source_fields: ['promotionName', 'promoName', 'offerName'],
          description: '促销名称',
          data_type: 'string',
          example_value: '限时特价',
          occurrence_count: 45,
          related_types: ['营销消息', '促销通知'],
          category: 'marketing',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '49',
          variable_name: 'eventType',
          source_fields: ['eventType', 'activityType', 'campaignType'],
          description: '事件类型',
          data_type: 'string',
          example_value: '促销活动',
          occurrence_count: 35,
          related_types: ['营销消息', '事件通知'],
          category: 'marketing',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 系统配置变量
        {
          variable_id: '50',
          variable_name: 'configValue',
          source_fields: ['configValue', 'settingValue', 'parameterValue'],
          description: '配置值',
          data_type: 'string',
          example_value: 'enabled',
          occurrence_count: 25,
          related_types: ['系统通知', '配置消息'],
          category: 'system',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '51',
          variable_name: 'settingName',
          source_fields: ['settingName', 'configName', 'parameterName'],
          description: '设置名称',
          data_type: 'string',
          example_value: '邮件通知',
          occurrence_count: 20,
          related_types: ['系统通知', '设置消息'],
          category: 'system',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 通知相关变量
        {
          variable_id: '52',
          variable_name: 'notificationType',
          source_fields: ['notificationType', 'messageType', 'alertType'],
          description: '通知类型',
          data_type: 'string',
          example_value: '系统通知',
          occurrence_count: 40,
          related_types: ['系统通知', '消息通知'],
          category: 'notification',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '53',
          variable_name: 'priority',
          source_fields: ['priority', 'level', 'importance'],
          description: '优先级',
          data_type: 'string',
          example_value: '高',
          occurrence_count: 30,
          related_types: ['系统通知', '紧急通知'],
          category: 'notification',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '54',
          variable_name: 'channel',
          source_fields: ['channel', 'platform', 'medium'],
          description: '渠道',
          data_type: 'string',
          example_value: '短信',
          occurrence_count: 35,
          related_types: ['系统通知', '渠道消息'],
          category: 'notification',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '55',
          variable_name: 'templateId',
          source_fields: ['templateId', 'templateCode', 'templateName'],
          description: '模板ID',
          data_type: 'string',
          example_value: 'TPL001',
          occurrence_count: 25,
          related_types: ['系统通知', '模板消息'],
          category: 'notification',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 时间格式化变量
        {
          variable_id: '56',
          variable_name: 'date',
          source_fields: ['date', 'currentDate', 'today'],
          description: '日期',
          data_type: 'date',
          example_value: '2024-01-20',
          occurrence_count: 60,
          related_types: ['系统通知', '时间消息'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '57',
          variable_name: 'time',
          source_fields: ['time', 'currentTime', 'now'],
          description: '时间',
          data_type: 'date',
          example_value: '15:30:45',
          occurrence_count: 40,
          related_types: ['系统通知', '时间消息'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '58',
          variable_name: 'datetime',
          source_fields: ['datetime', 'currentDateTime', 'timestamp'],
          description: '日期时间',
          data_type: 'date',
          example_value: '2024-01-20 15:30:45',
          occurrence_count: 70,
          related_types: ['系统通知', '时间消息'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '59',
          variable_name: 'weekday',
          source_fields: ['weekday', 'dayOfWeek', 'weekDay'],
          description: '星期',
          data_type: 'string',
          example_value: '星期一',
          occurrence_count: 30,
          related_types: ['系统通知', '时间消息'],
          category: 'time',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        // 业务特定变量
        {
          variable_id: '60',
          variable_name: 'channelName',
          source_fields: ['channelName', 'channelTitle', 'channelLabel'],
          description: '通道名称',
          data_type: 'string',
          example_value: '腾讯云短信',
          occurrence_count: 35,
          related_types: ['系统通知', '通道消息'],
          category: 'business',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '61',
          variable_name: 'templateName',
          source_fields: ['templateName', 'templateTitle', 'templateLabel'],
          description: '模板名称',
          data_type: 'string',
          example_value: '订单确认模板',
          occurrence_count: 30,
          related_types: ['系统通知', '模板消息'],
          category: 'business',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '62',
          variable_name: 'ruleName',
          source_fields: ['ruleName', 'ruleTitle', 'ruleLabel'],
          description: '规则名称',
          data_type: 'string',
          example_value: '自动分发规则',
          occurrence_count: 25,
          related_types: ['系统通知', '规则消息'],
          category: 'business',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        },
        {
          variable_id: '63',
          variable_name: 'messageType',
          source_fields: ['messageType', 'msgType', 'type'],
          description: '消息类型',
          data_type: 'string',
          example_value: '短信',
          occurrence_count: 45,
          related_types: ['系统通知', '消息通知'],
          category: 'business',
          is_system: true,
          created_time: '2024-01-01T00:00:00Z',
          updated_time: '2024-01-01T00:00:00Z'
        }
      ];
      setVariables(mockVariables);
    } catch (error: any) {
      console.error('获取变量列表失败:', error);
      message.error(`获取变量列表失败: ${error.message}`);
      setVariables([]);
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      // 验证模板内容是否完整
      let hasContent = false;
      switch (templateType) {
        case 'sms':
          hasContent = !!templateContent.content;
          break;
        case 'email':
          hasContent = !!templateContent.content;
          break;
        case 'wechat':
          hasContent = !!templateContent.wechat_title || !!templateContent.wechat_description;
          break;
        case 'wecom':
          hasContent = !!templateContent.wecom_title || !!templateContent.wecom_description;
          break;
        case 'dingtalk':
          hasContent = !!templateContent.dingtalk_title || !!templateContent.dingtalk_description;
          break;
        case 'multi':
          hasContent = !!templateContent.content || !!templateContent.title;
          break;
        default:
          hasContent = !!templateContent.content;
          break;
      }
      if (!hasContent) {
        message.error('请输入消息内容');
        return;
      }
      // 根据模板类型验证必填字段
      switch (templateType) {
        case 'sms':
          if (!templateContent.signature) {
            message.error('请输入短信签名');
            return;
          }
          if (!templateContent.sender) {
            message.error('请输入发件人');
            return;
          }
          break;
        case 'email':
          if (!templateContent.sender) {
            message.error('请输入发件人');
            return;
          }
          break;
        case 'wechat':
          if (!templateContent.wechat_title) {
            message.error('请输入微信标题');
            return;
          }
          if (!templateContent.sender) {
            message.error('请输入发件人');
            return;
          }
          break;
        case 'wecom':
          if (!templateContent.wecom_title) {
            message.error('请输入企业微信标题');
            return;
          }
          if (!templateContent.sender) {
            message.error('请输入发件人');
            return;
          }
          break;
        case 'dingtalk':
          if (!templateContent.dingtalk_title) {
            message.error('请输入钉钉标题');
            return;
          }
          if (!templateContent.sender) {
            message.error('请输入发件人');
            return;
          }
          break;
        case 'multi':
          if (!templateContent.title || !templateContent.sender || !templateContent.recipient) {
            message.error('请完善多类型模板信息');
            return;
          }
          break;
      }
      // 根据模板类型构建正确的数据结构
      let templateContentData: any = {};
      switch (templateType) {
        case 'sms':
          templateContentData = {
            sms: templateContent.content,
            signature: templateContent.signature,
            sender: templateContent.sender
          };
          break;
        case 'email':
          templateContentData = {
            email: templateContent.content,
            sender: templateContent.sender,
            email_attachment: templateContent.email_attachment
          };
          break;
        case 'wechat':
          templateContentData = {
            wechat: {
              title: templateContent.wechat_title,
              content: templateContent.wechat_description,
              url: templateContent.wechat_url
            },
            sender: templateContent.sender
          };
          break;
        case 'wecom':
          templateContentData = {
            wecom: {
              title: templateContent.wecom_title,
              content: templateContent.wecom_description,
              url: templateContent.wecom_url
            },
            sender: templateContent.sender
          };
          break;
        case 'dingtalk':
          templateContentData = {
            dingtalk: {
              title: templateContent.dingtalk_title,
              content: templateContent.dingtalk_description,
              url: templateContent.dingtalk_url
            },
            sender: templateContent.sender
          };
          break;
        case 'multi':
          templateContentData = {
            title: templateContent.title,
            content: templateContent.content,
            sender: templateContent.sender,
            recipient: templateContent.recipient
          };
          break;
        default:
          // 如果模板类型未知，尝试保持原有结构
          if (templateContent.content) {
            templateContentData = {
              content: templateContent.content,
              sender: templateContent.sender
            };
          }
          if (templateContent.wechat_title || templateContent.wechat_description) {
            templateContentData.wechat = {
              title: templateContent.wechat_title,
              content: templateContent.wechat_description,
              url: templateContent.wechat_url
            };
          }
          if (templateContent.wecom_title || templateContent.wecom_description) {
            templateContentData.wecom = {
              title: templateContent.wecom_title,
              content: templateContent.wecom_description,
              url: templateContent.wecom_url
            };
          }
          if (templateContent.dingtalk_title || templateContent.dingtalk_description) {
            templateContentData.dingtalk = {
              title: templateContent.dingtalk_title,
              content: templateContent.dingtalk_description,
              url: templateContent.dingtalk_url
            };
          }
          break;
      }
      // 合并表单数据和模板内容
      const submitData = {
        ...values,
        template_content: templateContentData
      };
      await onSubmit(submitData);
      // 提交成功后重置表单
      form.resetFields();
      setTemplateContent({ content: '' });
      setTemplateType('');
    } catch (error) {
      message.error('请检查表单填写是否正确');
    }
  };
  const handleCancel = () => {
    form.resetFields();
    setTemplateContent({ content: '' });
    setTemplateType('');
    onCancel();
  };
  // 处理变量插入到内容中
  const handleVariableInsert = (variableName: string) => {
    const currentContent = templateContent.content || '';
    const variableText = `{{${variableName}}}`;
    setTemplateContent({
      ...templateContent,
      content: currentContent + variableText
    });
    message.success(`已插入变量: ${variableName}`);
  };
  // 获取数据类型颜色
  const getDataTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      string: 'green',
      number: 'orange',
      boolean: 'purple',
      date: 'cyan',
      array: 'magenta',
      object: 'red'
    };
    return colorMap[type] || 'default';
  };
  // 渲染短信模板内容
  const renderSmsTemplate = () => (
    <>
      <Form.Item
        name="content"
        label="短信内容"
        rules={[
          { required: true, message: '请输入短信内容' },
          { max: 500, message: '短信内容不能超过500个字符' }
        ]}
      >
        <TextArea
          placeholder="请输入短信内容，支持变量替换，如：{{变量名}}"
          rows={4}
          value={templateContent.content}
          onChange={(e) => setTemplateContent({ ...templateContent, content: e.target.value })}
      style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="signature"
        label="短信签名"
        rules={[
          { required: true, message: '请输入短信签名' },
          { max: 20, message: '短信签名不能超过20个字符' }
        ]}
      >
        <Input
          placeholder="请输入短信签名，如：【公司名称】"
          value={templateContent.signature}
          onChange={(e) => setTemplateContent({ ...templateContent, signature: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="sender"
        label="发件人"
        rules={[
          { required: true, message: '请输入发件人' },
          { max: 50, message: '发件人不能超过50个字符' }
        ]}
      >
        <Input
          placeholder="请输入发件人"
          value={templateContent.sender}
          onChange={(e) => setTemplateContent({ ...templateContent, sender: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
    </>
  );
  // 渲染微信模板内容
  const renderWechatTemplate = () => (
    <>
      <Form.Item
        name="wechat_title"
        label="微信标题"
        rules={[
          { required: true, message: '请输入微信标题' },
          { max: 100, message: '微信标题不能超过100个字符' }
        ]}
      >
        <Input
          placeholder="请输入微信标题"
          value={templateContent.wechat_title}
          onChange={(e) => setTemplateContent({ ...templateContent, wechat_title: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="content"
        label="微信内容"
        rules={[
          { required: true, message: '请输入微信内容' },
          { max: 1000, message: '微信内容不能超过1000个字符' }
        ]}
      >
        <TextArea
          placeholder="请输入微信内容，支持变量替换，如：{{变量名}}"
          rows={6}
          value={templateContent.content}
          onChange={(e) => setTemplateContent({ ...templateContent, content: e.target.value })}
                style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="wechat_description"
        label="微信描述"
        rules={[{ max: 200, message: '微信描述不能超过200个字符' }]}
      >
        <TextArea
          placeholder="请输入微信描述（可选）"
          rows={3}
          value={templateContent.wechat_description}
          onChange={(e) => setTemplateContent({ ...templateContent, wechat_description: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
                <Form.Item
        name="wechat_url"
        label="微信链接"
        rules={[{ max: 500, message: '微信链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入微信链接（可选）"
          value={templateContent.wechat_url}
          onChange={(e) => setTemplateContent({ ...templateContent, wechat_url: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="wechat_image"
        label="微信图片"
        rules={[{ max: 500, message: '图片链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入图片链接或上传图片（可选）"
          value={templateContent.wechat_image}
          onChange={(e) => setTemplateContent({ ...templateContent, wechat_image: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="sender"
        label="发件人"
        rules={[
          { required: true, message: '请输入发件人' },
          { max: 50, message: '发件人不能超过50个字符' }
        ]}
      >
        <Input
          placeholder="请输入发件人"
          value={templateContent.sender}
          onChange={(e) => setTemplateContent({ ...templateContent, sender: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
    </>
  );
  // 渲染企业微信模板内容
  const renderWecomTemplate = () => (
    <>
      <Form.Item
        name="wecom_title"
        label="企业微信标题"
                  rules={[
          { required: true, message: '请输入企业微信标题' },
          { max: 100, message: '企业微信标题不能超过100个字符' }
                  ]}
                >
                  <Input
          placeholder="请输入企业微信标题"
          value={templateContent.wecom_title}
          onChange={(e) => setTemplateContent({ ...templateContent, wecom_title: e.target.value })}
          style={{ backgroundColor: '#fff' }}
                  />
                </Form.Item>
                <Form.Item
        name="content"
        label="企业微信内容"
        rules={[
          { required: true, message: '请输入企业微信内容' },
          { max: 1000, message: '企业微信内容不能超过1000个字符' }
        ]}
      >
        <TextArea
          placeholder="请输入企业微信内容，支持变量替换，如：{{变量名}}"
          rows={6}
          value={templateContent.content}
          onChange={(e) => setTemplateContent({ ...templateContent, content: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="wecom_description"
        label="企业微信描述"
        rules={[{ max: 200, message: '企业微信描述不能超过200个字符' }]}
      >
        <TextArea
          placeholder="请输入企业微信描述（可选）"
          rows={3}
          value={templateContent.wecom_description}
          onChange={(e) => setTemplateContent({ ...templateContent, wecom_description: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
                </Form.Item>
                <Form.Item
        name="wecom_url"
        label="企业微信链接"
        rules={[{ max: 500, message: '企业微信链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入企业微信链接（可选）"
          value={templateContent.wecom_url}
          onChange={(e) => setTemplateContent({ ...templateContent, wecom_url: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="wecom_image"
        label="企业微信图片"
        rules={[{ max: 500, message: '图片链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入图片链接或上传图片（可选）"
          value={templateContent.wecom_image}
          onChange={(e) => setTemplateContent({ ...templateContent, wecom_image: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
                </Form.Item>
      <Form.Item
        name="sender"
        label="发件人"
        rules={[
          { required: true, message: '请输入发件人' },
          { max: 50, message: '发件人不能超过50个字符' }
        ]}
      >
        <Input
          placeholder="请输入发件人"
          value={templateContent.sender}
          onChange={(e) => setTemplateContent({ ...templateContent, sender: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
    </>
  );
  // 渲染钉钉模板内容
  const renderDingtalkTemplate = () => (
    <>
      <Form.Item
        name="dingtalk_title"
        label="钉钉标题"
        rules={[
          { required: true, message: '请输入钉钉标题' },
          { max: 100, message: '钉钉标题不能超过100个字符' }
        ]}
      >
        <Input
          placeholder="请输入钉钉标题"
          value={templateContent.dingtalk_title}
          onChange={(e) => setTemplateContent({ ...templateContent, dingtalk_title: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="content"
        label="钉钉内容"
        rules={[
          { required: true, message: '请输入钉钉内容' },
          { max: 1000, message: '钉钉内容不能超过1000个字符' }
        ]}
      >
        <TextArea
          placeholder="请输入钉钉内容，支持变量替换，如：{{变量名}}"
          rows={6}
          value={templateContent.content}
          onChange={(e) => setTemplateContent({ ...templateContent, content: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="dingtalk_description"
        label="钉钉描述"
        rules={[{ max: 200, message: '钉钉描述不能超过200个字符' }]}
      >
        <TextArea
          placeholder="请输入钉钉描述（可选）"
          rows={3}
          value={templateContent.dingtalk_description}
          onChange={(e) => setTemplateContent({ ...templateContent, dingtalk_description: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="dingtalk_url"
        label="钉钉链接"
        rules={[{ max: 500, message: '钉钉链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入钉钉链接（可选）"
          value={templateContent.dingtalk_url}
          onChange={(e) => setTemplateContent({ ...templateContent, dingtalk_url: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="dingtalk_image"
        label="钉钉图片"
        rules={[{ max: 500, message: '图片链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入图片链接或上传图片（可选）"
          value={templateContent.dingtalk_image}
          onChange={(e) => setTemplateContent({ ...templateContent, dingtalk_image: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="sender"
        label="发件人"
        rules={[
          { required: true, message: '请输入发件人' },
          { max: 50, message: '发件人不能超过50个字符' }
        ]}
      >
        <Input
          placeholder="请输入发件人"
          value={templateContent.sender}
          onChange={(e) => setTemplateContent({ ...templateContent, sender: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
    </>
  );
  // 渲染多类型适配模板内容
  const renderMultiTemplate = () => (
    <>
                  <Form.Item
                    name="title"
                    label="消息标题"
                    rules={[
                      { required: true, message: '请输入消息标题' },
                      { max: 100, message: '标题不能超过100个字符' }
                    ]}
                  >
                    <Input
                      placeholder="请输入消息标题"
          value={templateContent.title}
                      onChange={(e) => setTemplateContent({ ...templateContent, title: e.target.value })}
          style={{ backgroundColor: '#fff' }}
                    />
                  </Form.Item>
                  <Form.Item
                    name="content"
                    label="消息内容"
                    rules={[
                      { required: true, message: '请输入消息内容' },
                      { max: 1000, message: '内容不能超过1000个字符' }
                    ]}
                  >
                    <TextArea
                      placeholder="请输入消息内容，支持变量替换，如：{{变量名}}"
                      rows={6}
                      style={{ backgroundColor: '#fff' }}
                    />
                  </Form.Item>
                  <Form.Item
                    name="sender"
                    label="发件人"
                    rules={[
                      { required: true, message: '请输入发件人' },
                      { max: 50, message: '发件人不能超过50个字符' }
                    ]}
                  >
                    <Input
                      placeholder="请输入发件人"
          value={templateContent.sender}
                      onChange={(e) => setTemplateContent({ ...templateContent, sender: e.target.value })}
          style={{ backgroundColor: '#fff' }}
                    />
                  </Form.Item>
                  <Form.Item
                    name="recipient"
                    label="收件人"
                    rules={[
                      { required: true, message: '请输入收件人' },
                      { max: 50, message: '收件人不能超过50个字符' }
                    ]}
                  >
                    <Input
                      placeholder="请输入收件人"
          value={templateContent.recipient}
                      onChange={(e) => setTemplateContent({ ...templateContent, recipient: e.target.value })}
          style={{ backgroundColor: '#fff' }}
                    />
                  </Form.Item>
      <Form.Item
        name="signature"
        label="短信签名"
        rules={[{ max: 20, message: '短信签名不能超过20个字符' }]}
      >
        <Input
          placeholder="请输入短信签名（可选）"
          value={templateContent.signature}
          onChange={(e) => setTemplateContent({ ...templateContent, signature: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      {/* 微信多媒体字段 */}
      <Divider orientation="left" style={{ marginTop: 32, marginBottom: 16 }}>
        <span style={{ fontWeight: 'bold', fontSize: '14px' }}>微信多媒体内容（可选）</span>
      </Divider>
      <Form.Item
        name="wechat_image"
        label="微信图片"
        rules={[{ max: 500, message: '图片链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入图片链接或上传图片（可选）"
          value={templateContent.wechat_image}
          onChange={(e) => setTemplateContent({ ...templateContent, wechat_image: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      {/* 企业微信多媒体字段 */}
      <Divider orientation="left" style={{ marginTop: 32, marginBottom: 16 }}>
        <span style={{ fontWeight: 'bold', fontSize: '14px' }}>企业微信多媒体内容（可选）</span>
      </Divider>
      <Form.Item
        name="wecom_image"
        label="企业微信图片"
        rules={[{ max: 500, message: '图片链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入图片链接或上传图片（可选）"
          value={templateContent.wecom_image}
          onChange={(e) => setTemplateContent({ ...templateContent, wecom_image: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      {/* 钉钉多媒体字段 */}
      <Divider orientation="left" style={{ marginTop: 32, marginBottom: 16 }}>
        <span style={{ fontWeight: 'bold', fontSize: '14px' }}>钉钉多媒体内容（可选）</span>
      </Divider>
      <Form.Item
        name="dingtalk_image"
        label="钉钉图片"
        rules={[{ max: 500, message: '图片链接不能超过500个字符' }]}
      >
        <Input
          placeholder="请输入图片链接或上传图片（可选）"
          value={templateContent.dingtalk_image}
          onChange={(e) => setTemplateContent({ ...templateContent, dingtalk_image: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
    </>
  );
  // 渲染邮件模板内容
  const renderEmailTemplate = () => (
    <>
      <Form.Item
        name="content"
        label="邮件内容"
        rules={[
          { required: true, message: '请输入邮件内容' },
          { max: 5000, message: '邮件内容不能超过5000个字符' }
        ]}
      >
        <TextArea
          placeholder="请输入邮件内容，支持HTML格式和变量替换，如：{{变量名}}"
          rows={8}
          value={templateContent.content}
          onChange={(e) => setTemplateContent({ ...templateContent, content: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="sender"
        label="发件人"
        rules={[
          { required: true, message: '请输入发件人' },
          { max: 50, message: '发件人不能超过50个字符' }
        ]}
      >
        <Input
          placeholder="请输入发件人"
          value={templateContent.sender}
          onChange={(e) => setTemplateContent({ ...templateContent, sender: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
      <Form.Item
        name="email_attachment"
        label="邮件附件"
        rules={[{ max: 1000, message: '附件信息不能超过1000个字符' }]}
      >
        <TextArea
          placeholder="请输入附件信息，支持多个附件，格式：文件名1:文件路径1;文件名2:文件路径2"
          rows={3}
          value={templateContent.email_attachment}
          onChange={(e) => setTemplateContent({ ...templateContent, email_attachment: e.target.value })}
          style={{ backgroundColor: '#fff' }}
        />
      </Form.Item>
    </>
  );
  // 根据模板类型渲染对应的内容
  const renderTemplateContent = () => {
    switch (templateType) {
      case 'sms':
        return renderSmsTemplate();
      case 'email':
        return renderEmailTemplate();
      case 'wechat':
        return renderWechatTemplate();
      case 'wecom':
        return renderWecomTemplate();
      case 'dingtalk':
        return renderDingtalkTemplate();
      case 'multi':
        return renderMultiTemplate();
      default:
        return (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#999',
            border: '2px dashed #d9d9d9',
            borderRadius: '6px',
            margin: '20px 0'
          }}>
            请先选择模板类型
                </div>
        );
    }
  };
  return (
    <Modal
      title={template ? '编辑模板' : '新建模板'}
      open={visible}
      onCancel={handleCancel}
      width={1000}
      style={{ backgroundColor: '#fff' }}
      styles={{body: { backgroundColor: '#fff', padding: 0 }}}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSubmit}
          style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
        >
          保存
        </Button>
      ]}
    >
      <div style={{ backgroundColor: '#fff', minHeight: '600px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{ backgroundColor: '#fff' }}
          tabBarStyle={{ backgroundColor: '#fff', color: '#000', margin: 0, padding: '0 16px' }}
         items={[
  {
    key: 'basic',
    label: '基本信息',
    children: (
      <div style={{ padding: '24px', backgroundColor: '#fff' }}>
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          style={{ backgroundColor: '#fff' }}
          onValuesChange={handleFormValuesChange}
        >
          {/* 基本信息分组 */}
          <Divider orientation="left" style={{ marginTop: 0, marginBottom: 24 }}>
            <span style={{ fontWeight: 'bold', fontSize: '16px' }}>基本信息</span>
          </Divider>
          <Form.Item
            name="template_name"
            label="模板名称"
            rules={[
              { required: true, message: '请输入模板名称' },
              { max: 100, message: '模板名称不能超过100个字符' }
            ]}
          >
            <Input
              placeholder="请输入模板名称"
              style={{ backgroundColor: '#fff' }}
            />
          </Form.Item>
          <Form.Item
            name="template_type"
            label="模板类型"
            rules={[{ required: true, message: '请选择模板类型' }]}
          >
            <Select
              placeholder="请选择模板类型"
              value={templateType}
              onChange={handleTemplateTypeChange}
              style={{ backgroundColor: '#fff' }}
            >
              <Option value="sms">短信</Option>
              <Option value="email">邮件</Option>
              <Option value="wechat">微信</Option>
              <Option value="wecom">企业微信</Option>
              <Option value="dingtalk">钉钉</Option>
              <Option value="multi">多类型适配</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="applicable_scenario"
            label="适用场景"
            rules={[{ required: true, message: '请输入适用场景' }]}
          >
            <Input
              placeholder="请输入适用场景，如：订单通知、验证码发送等"
              style={{ backgroundColor: '#fff' }}
            />
          </Form.Item>
          <Form.Item
            name="template_status"
            label="模板状态"
            initialValue="draft"
          >
            <Select
              placeholder="请选择模板状态"
              style={{ backgroundColor: '#fff' }}
            >
              <Option value="draft">草稿</Option>
              <Option value="enabled">启用</Option>
              <Option value="disabled">禁用</Option>
            </Select>
          </Form.Item>
          {/* 模板内容分组 */}
          <Divider orientation="left" style={{ marginTop: 32, marginBottom: 24 }}>
            <span style={{ fontWeight: 'bold', fontSize: '16px' }}>
              {templateType ? `${getTemplateTypeName(templateType)}模板内容` : '模板内容'}
            </span>
          </Divider>
          {renderTemplateContent()}
          {/* 变量库 */}
          {templateType && (
            <div style={{ marginTop: 16, marginBottom: 24 }}>
              <div style={{
                fontSize: '13px',
                fontWeight: '500',
                color: '#333',
                marginBottom: '8px'
              }}>
                可用变量：
              </div>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                padding: '8px',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                backgroundColor: '#fafafa',
                minHeight: '40px'
              }}>
                {loading ? (
                  <div style={{ color: '#999', fontSize: '11px' }}>加载变量中...</div>
                ) : variables.length > 0 ? (
                  variables.map((variable) => (
                    <div
                      key={variable.variable_id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px',
                        padding: '2px 6px',
                        backgroundColor: '#fff',
                        border: '1px solid #d9d9d9',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        fontSize: '10px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#1890ff';
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(24, 144, 255, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#d9d9d9';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      onClick={() => handleVariableInsert(variable.variable_name)}
                      title={`${variable.description} (${variable.data_type})`}
                    >
                      <Tag
                        color="blue"
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '9px',
                          margin: 0,
                          padding: '0 3px',
                          lineHeight: '14px',
                          height: '16px'
                        }}
                      >
                        {variable.variable_name}
                      </Tag>
                      <Tag
                        color={getDataTypeColor(variable.data_type)}
                        style={{
                          fontSize: '8px',
                          margin: 0,
                          padding: '0 3px',
                          lineHeight: '14px',
                          height: '16px'
                        }}
                      >
                        {variable.data_type}
                      </Tag>
                      <Button
                        type="text"
                        size="small"
                        icon={<PlusOutlined />}
                        style={{
                          padding: '0 2px',
                          height: '14px',
                          fontSize: '8px',
                          color: '#52c41a',
                          minWidth: '14px'
                        }}
                      />
                    </div>
                  ))
                ) : (
                  <div style={{ color: '#999', fontSize: '11px' }}>暂无可用变量</div>
                )}
              </div>
            </div>
          )}
        </Form>
      </div>
    )
  }
]} />
      </div>
    </Modal>
  );
};
// 获取模板类型名称
const getTemplateTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    sms: '短信',
    email: '邮件',
    wechat: '微信',
    wecom: '企业微信',
    dingtalk: '钉钉',
    multi: '多类型适配'
  };
  return typeMap[type] || type;
};
export default EnhancedTemplateForm;