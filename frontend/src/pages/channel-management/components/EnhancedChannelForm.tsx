import React, { useState, useEffect, useMemo } from 'react';
import { Modal, Form, Input, Select, Button, Card, Space, Switch, Row, Col, Tag, App, Tabs } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeInvisibleOutlined, EyeTwoTone, QuestionCircleOutlined } from '@ant-design/icons';
import { Channel } from '../../../types/channel';
import ChannelConfigService from '../../../service/channelConfigService';
import WeChatConfigHelp from './WeChatConfigHelp';
import { wecomValidationService, ValidationResult } from './WecomValidationService';

const { TextArea } = Input;
const { Option } = Select;
// 移除过时的TabPane导入

interface EnhancedChannelFormProps {
  visible: boolean;
  channel?: Channel | null;
  onCancel: () => void;
  onSubmit: (values: any) => Promise<boolean>;
}

const EnhancedChannelForm: React.FC<EnhancedChannelFormProps> = ({
  visible,
  channel,
  onCancel,
  onSubmit,
}) => {
  const { message } = App.useApp();

  const [form] = Form.useForm();
  const [configForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [formsInitialized, setFormsInitialized] = useState(false);
  const [formMounted, setFormMounted] = useState(false);
  const [currentConfig, setCurrentConfig] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [currentChannelType, setCurrentChannelType] = useState('sms');

  // 自定义供应商管理状态
  const [customVendors, setCustomVendors] = useState<string[]>([]);
  const [addVendorModalVisible, setAddVendorModalVisible] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');

  // 企业微信配置帮助状态
  const [wechatHelpVisible, setWechatHelpVisible] = useState(false);

  // 验证状态
  const [validationLoading, setValidationLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [testMessageModalVisible, setTestMessageModalVisible] = useState(false);
  const [testUserId, setTestUserId] = useState('');

  // 供应商选项
  const supplierOptions: Record<string, string[]> = {
    sms: ['阿里云', '腾讯云', '华为云', '网易云'],
    email: ['SendGrid', '自建', '阿里云', '腾讯云'],
    wechat: ['腾讯', '自建'],
    wecom: ['腾讯', '自建'],
    dingtalk: ['钉钉', '自建'],
  };

  // 企业微信专用配置选项
  const wecomConfigOptions = {
    messageTypes: [
      { value: 'text', label: '文本消息' },
      { value: 'image', label: '图片消息' },
      { value: 'voice', label: '语音消息' },
      { value: 'video', label: '视频消息' },
      { value: 'file', label: '文件消息' },
      { value: 'textcard', label: '文本卡片' },
      { value: 'news', label: '图文消息' },
      { value: 'mpnews', label: '图文消息(mpnews)' },
      { value: 'markdown', label: 'Markdown消息' }
    ],
    securityLevels: [
      { value: 'plain', label: '明文模式' },
      { value: 'compatible', label: '兼容模式' },
      { value: 'safe', label: '安全模式' }
    ],
    safeOptions: [
      { value: 0, label: '普通消息' },
      { value: 1, label: '保密消息' }
    ],
    duplicateCheckOptions: [
      { value: 0, label: '关闭' },
      { value: 1, label: '开启' }
    ]
  };

  // 通道类型标签
  const channelTypeLabels = {
    sms: { color: 'green', text: '短信' },
    email: { color: 'blue', text: '邮件' },
    wechat: { color: 'green', text: '微信' },
    wecom: { color: 'green', text: '企业微信' },
    dingtalk: { color: 'orange', text: '钉钉' },
  };

  // 确保表单实例正确初始化
  useEffect(() => {
    // 简化初始化逻辑，避免复杂的条件检查
    const timer = setTimeout(() => {
      setFormsInitialized(true);
      console.log('✅ 表单实例初始化完成');
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // 监听表单挂载状态
  useEffect(() => {
    if (visible) {
      // 简化挂载逻辑，减少延迟时间
      const timer = setTimeout(() => {
        setFormMounted(true);
        console.log('✅ 表单已挂载到 DOM');
      }, 50);

      return () => {
        clearTimeout(timer);
        setFormMounted(false);
      };
    } else {
      setFormMounted(false);
    }
  }, [visible]);

  // 初始化表单 - 修复时机问题
  useEffect(() => {
    if (visible && formsInitialized && formMounted) {
      console.log('🔍 表单初始化开始');
      console.log('🔍 通道数据:', channel);
      console.log('🔍 表单实例:', form);
      console.log('🔍 配置表单实例:', configForm);

      // 确保表单实例存在且已连接到 Form 组件
      if (!form || !configForm) {
        console.error('❌ 表单实例未初始化');
        return;
      }

      // 使用 setTimeout 确保表单组件完全渲染后再设置值
      const initTimer = setTimeout(() => {
        try {
          if (channel) {
            // 编辑通道逻辑
            const channelType = channel.type;
            setCurrentChannelType(channelType);
            console.log('🔍 设置通道类型:', channelType);

            form.setFieldsValue({
              name: channel.name,
              type: channelType,
              vendor: channel.vendor,
              status: channel.status,
              hasCostTag: channel.hasCostTag || false,
              costPerMessage: channel.costPerMessage || 0.05,
              monthlyBudget: channel.monthlyBudget || 0,
              balanceAlertThreshold: channel.balanceAlertThreshold || 100,
              balanceAlertEnabled: channel.balanceAlertEnabled !== false,
            });

            // 设置配置表单值
            if (channel.config) {
              const channelConfig = channel.config;
              if (channelType === 'wecom') {
                configForm.setFieldsValue({
                  apiUrl: 'https://qyapi.weixin.qq.com',
                  apiMethod: 'POST',
                  corpId: channelConfig.corpId || '',
                  agentId: channelConfig.agentId || '',
                  secret: channelConfig.secret || '',
                  safe: channelConfig.safe || 0,
                  enableDuplicateCheck: channelConfig.enableDuplicateCheck || 0,
                  duplicateCheckInterval: channelConfig.duplicateCheckInterval || 1800,
                  securityLevel: channelConfig.securityLevel || 'plain',
                  supportedMessageTypes: channelConfig.supportedMessageTypes || ['text'],
                  token: channelConfig.token || '',
                  encodingAESKey: channelConfig.encodingAESKey || '',
                });
                console.log('✅ 企业微信配置设置完成');
              } else {
                configForm.setFieldsValue({
                  apiUrl: channelConfig.apiUrl || '',
                  apiMethod: channelConfig.apiMethod || 'POST',
                  params: channelConfig.params || [],
                  configStatus: channelConfig.configStatus !== false,
                  remark: channelConfig.remark || '',
                });
              }
            } else {
              // 没有配置，设置默认值
              if (channelType === 'wecom') {
                configForm.setFieldsValue({
                  apiUrl: 'https://qyapi.weixin.qq.com',
                  apiMethod: 'POST',
                  corpId: '',
                  agentId: '',
                  secret: '',
                  safe: 0,
                  enableDuplicateCheck: 0,
                  duplicateCheckInterval: 1800,
                  securityLevel: 'plain',
                  supportedMessageTypes: ['text'],
                  token: '',
                  encodingAESKey: '',
                });
              } else {
                configForm.setFieldsValue({
                  apiUrl: '',
                  apiMethod: 'POST',
                  params: [],
                  configStatus: true,
                  remark: '',
                });
              }
            }
          } else {
            // 新建通道逻辑
            console.log('🔍 新建通道初始化');
            setCurrentChannelType('sms');

            form.setFieldsValue({
              name: '',
              type: 'sms',
              vendor: '阿里云',
              status: 'normal',
              hasCostTag: false,
            });

            configForm.setFieldsValue({
              apiUrl: '',
              apiMethod: 'POST',
              params: [],
              configStatus: true,
              remark: '',
            });

            console.log('✅ 新建通道初始化完成');
          }

          console.log('✅ 表单值设置完成');
        } catch (error) {
          console.error('❌ 设置表单值失败:', error);
        }
      }, 100); // 延迟100ms确保表单完全渲染

      return () => clearTimeout(initTimer);
    }
  }, [visible, formsInitialized, formMounted, channel, form, configForm]);

  // 加载通道配置
  const loadChannelConfig = async (channelId: string) => {
    try {
      const configs = await ChannelConfigService.getChannelConfigs({ channelId });
      if (configs.list.length > 0) {
        const config = configs.list[0];
        setCurrentConfig(config);
        configForm.setFieldsValue({
          configName: config.configName,
          apiUrl: config.apiConfig?.url || '',
          apiMethod: config.apiConfig?.method || 'POST',
          params: config.params || [],
          configStatus: config.status === 'enabled',
          remark: config.remark,
        });
      } else {
        setCurrentConfig(null);
        configForm.setFieldsValue({
          configName: '',
          apiUrl: '',
          apiMethod: 'POST',
          params: [],
          configStatus: true,
          remark: '',
        });
      }
    } catch (error) {
      console.log('没有找到现有配置，将创建新配置');
      setCurrentConfig(null);
    }
  };

  // 处理表单提交
  const handleSubmit = async () => {
    try {
      setLoading(true);

      // 验证表单
      const basicValues = await form.validateFields();
      const configValues = await configForm.validateFields();

      console.log('表单数据:', { basicValues, configValues });

      // 构建提交数据
      const submitData = {
        name: basicValues.name,
        type: basicValues.type,
        vendor: basicValues.vendor,
        status: basicValues.status,
        hasCostTag: basicValues.hasCostTag || false,
        // 费用设置数据
        costPerMessage: basicValues.hasCostTag ? basicValues.costPerMessage : undefined,
        monthlyBudget: basicValues.hasCostTag ? basicValues.monthlyBudget : undefined,
        balanceAlertThreshold: basicValues.hasCostTag ? basicValues.balanceAlertThreshold : undefined,
        balanceAlertEnabled: basicValues.hasCostTag ? basicValues.balanceAlertEnabled : undefined,
        config: configValues, // 直接使用详细配置的值
      };

      // 企业微信通道特殊处理
      if (basicValues.type === 'wecom') {
        // 自动设置企业微信固定接口地址
        submitData.config = {
          ...submitData.config,
          apiUrl: 'https://qyapi.weixin.qq.com',
          apiMethod: 'POST'
        };
      }

      console.log('提交数据:', submitData);

      // 调用父组件的提交函数
      const success = await onSubmit(submitData);

      if (success) {
        // 触发通道数据变化事件，通知其他页面刷新
        window.dispatchEvent(new CustomEvent('channel-data-changed', {
          detail: { action: channel ? 'update' : 'create', data: submitData }
        }));

        message.success(channel ? '更新成功' : '创建成功');
        onCancel();
      }
    } catch (error: any) {
      console.error('表单提交失败:', error);
      if (error.errorFields) {
        message.error('请检查表单填写是否正确');
      } else {
        message.error(`操作失败: ${error.message || '未知错误'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 处理通道类型变化
  const handleChannelTypeChange = (type: string) => {
    console.log('🔍 通道类型变化:', type);
    console.log('🔍 当前通道类型:', currentChannelType);

    setCurrentChannelType(type);
    const suppliers = supplierOptions[type] || [];
    console.log('🔍 供应商选项:', suppliers);

    // 如果当前供应商不在新类型的建议列表中，则设置为第一个建议
    const currentVendor = form.getFieldValue('vendor');
    console.log('🔍 当前供应商:', currentVendor);

    if (!suppliers.includes(currentVendor)) {
      console.log('🔍 更新供应商为:', suppliers[0]);
      form.setFieldsValue({ vendor: suppliers[0] || '' });
    }

    // 根据通道类型设置默认配置
    if (type === 'wecom') {
      // 企业微信通道默认配置
      configForm.setFieldsValue({
        apiUrl: 'https://qyapi.weixin.qq.com',
        apiMethod: 'POST',
        corpId: '',
        agentId: '',
        secret: '',
        safe: 0,
        enableDuplicateCheck: 0,
        duplicateCheckInterval: 1800,
        securityLevel: 'plain',
        supportedMessageTypes: ['text'],
        token: '',
        encodingAESKey: '',
      });
    } else {
      // 其他通道默认配置
      configForm.setFieldsValue({
        apiUrl: '',
        apiMethod: 'POST',
        params: [],
        configStatus: true,
        remark: '',
      });
    }
  };

  // 处理供应商选择变化
  const handleVendorChange = (value: string) => {
    try {
      console.log('供应商选择变化:', value);
      if (value === '__add_new__') {
        console.log('打开添加供应商模态框');
        setAddVendorModalVisible(true);
        // 清空当前选择
        try {
          form.setFieldsValue({ vendor: undefined });
        } catch (formError) {
          console.error('清空表单值失败:', formError);
        }
      }
    } catch (error: any) {
      console.error('处理供应商选择变化时发生错误:', error);
      message.error(`处理供应商选择失败: ${error.message || '未知错误'}`);
    }
  };


  // 检查表单连接状态
  const checkFormConnection = () => {
    // 简化表单连接检查
    const formConnected = !!(form && typeof form.getFieldsValue === 'function');
    const configFormConnected = !!(configForm && typeof configForm.getFieldsValue === 'function');

    console.log('🔍 表单连接状态检查:', {
      formConnected,
      configFormConnected,
      formExists: !!form,
      configFormExists: !!configForm
    });

    return formConnected && configFormConnected;
  };

    // 企业微信配置验证函数
  const validateWecomConfig = async () => {
    console.log('🔍 开始验证企业微信配置');
    console.log('🔍 当前通道类型:', currentChannelType);
    console.log('🔍 配置表单实例:', configForm);
    console.log('🔍 表单初始化状态:', formsInitialized);

    // 检查通道类型
    if (currentChannelType !== 'wecom') {
      console.log('❌ 当前不是企业微信通道类型');
      message.error('请先选择企业微信通道类型');
      return;
    }

    setValidationLoading(true);
    setValidationResult(null);

    try {
      // 确保表单实例存在且已连接
      if (!configForm || typeof configForm.getFieldsValue !== 'function') {
        console.log('❌ 配置表单实例未正确初始化');
        message.error('表单未正确初始化，请重试');
        return;
      }

      // 检查表单连接状态
      if (!checkFormConnection()) {
        console.log('❌ 表单未正确连接，等待重试...');
        await new Promise(resolve => setTimeout(resolve, 300));

        if (!checkFormConnection()) {
          message.error('表单未正确初始化，请重试');
          return;
        }
      }

      // 安全地获取表单值
      let configValues;
      try {
        configValues = configForm.getFieldsValue();
        console.log('🔍 获取表单值:', configValues);
      } catch (error) {
        console.error('❌ 获取表单值失败:', error);
        message.error('获取表单数据失败，请重试');
        return;
      }

      // 检查表单值是否为空对象
      if (!configValues || Object.keys(configValues).length === 0) {
        console.log('❌ 表单值为空，尝试重新获取');
        // 再次等待并重试
        await new Promise(resolve => setTimeout(resolve, 100));
        try {
          const retryValues = configForm.getFieldsValue();
          console.log('🔍 重试获取表单值:', retryValues);

          if (!retryValues || Object.keys(retryValues).length === 0) {
            message.error('无法获取表单数据，请确保已填写配置信息');
            return;
          }
          configValues = retryValues;
        } catch (error) {
          console.error('❌ 重试获取表单值失败:', error);
          message.error('获取表单数据失败，请重试');
          return;
        }
      }

      const { corpId, agentId, secret } = configValues;
      console.log('🔍 解析的配置:', { corpId, agentId, secretLength: secret?.length });

      // 手动验证必填字段
      if (!corpId || !agentId || !secret) {
        console.log('❌ 必填字段验证失败:', { corpId: !!corpId, agentId: !!agentId, secret: !!secret });
        message.error('请填写完整的企业微信配置信息');
        return;
      }

      console.log('✅ 开始验证企业微信配置:', { corpId, agentId, secretLength: secret?.length });

      const result = await wecomValidationService.validateWecomConfig({
        corpId,
        agentId,
        secret
      });

      console.log('🔍 验证结果:', result);
      setValidationResult(result);

      if (result.success) {
        message.success('企业微信配置验证成功！');
      } else {
        message.error('企业微信配置验证失败，请检查配置');
      }

    } catch (error: any) {
      console.error('❌ 验证失败:', error);
      message.error(`验证失败: ${error.message || '未知错误'}`);
    } finally {
      setValidationLoading(false);
    }
  };

  // 发送测试消息
  const sendTestMessage = async () => {
    if (!testUserId.trim()) {
      message.error('请输入测试用户ID');
      return;
    }

    setValidationLoading(true);

    try {
      // 确保表单实例存在且已连接
      if (!configForm || typeof configForm.getFieldsValue !== 'function') {
        console.log('❌ 配置表单实例未正确初始化');
        message.error('表单未正确初始化，请重试');
        return;
      }

      // 检查表单连接状态
      if (!checkFormConnection()) {
        console.log('❌ 表单未正确连接，等待重试...');
        await new Promise(resolve => setTimeout(resolve, 300));

        if (!checkFormConnection()) {
          message.error('表单未正确初始化，请重试');
          return;
        }
      }

      // 安全地获取表单值
      let configValues;
      try {
        configValues = configForm.getFieldsValue();
        console.log('🔍 发送测试消息 - 获取表单值:', configValues);
      } catch (error) {
        console.error('❌ 发送测试消息 - 获取表单值失败:', error);
        message.error('获取表单数据失败，请重试');
        return;
      }

      // 检查表单值是否为空对象
      if (!configValues || Object.keys(configValues).length === 0) {
        console.log('❌ 发送测试消息 - 表单值为空，尝试重新获取');
        // 再次等待并重试
        await new Promise(resolve => setTimeout(resolve, 100));
        try {
          const retryValues = configForm.getFieldsValue();
          console.log('🔍 发送测试消息 - 重试获取表单值:', retryValues);

          if (!retryValues || Object.keys(retryValues).length === 0) {
            message.error('无法获取表单数据，请确保已填写配置信息');
            return;
          }
          configValues = retryValues;
        } catch (error) {
          console.error('❌ 重试获取表单值失败:', error);
          message.error('获取表单数据失败，请重试');
          return;
        }
      }

      const { corpId, agentId, secret } = configValues;

      // 手动验证必填字段
      if (!corpId || !agentId || !secret) {
        message.error('请填写完整的企业微信配置信息');
        return;
      }

      const result = await wecomValidationService.sendTestMessage(
        { corpId, agentId, secret },
        testUserId.trim()
      );

      setValidationResult(result);

      if (result.success) {
        message.success('测试消息发送成功！');
        setTestMessageModalVisible(false);
      } else {
        message.error('测试消息发送失败');
      }

    } catch (error: any) {
      console.error('发送测试消息失败:', error);
      message.error(`发送失败: ${error.message || '未知错误'}`);
    } finally {
      setValidationLoading(false);
    }
  };

  // 处理添加新供应商
  const handleAddVendor = () => {
    try {
      console.log('处理添加新供应商, 当前输入:', newVendorName);
      if (newVendorName.trim()) {
        const vendorName = newVendorName.trim();
        console.log('供应商名称:', vendorName);
        console.log('预设供应商:', supplierOptions[currentChannelType]);
        console.log('自定义供应商:', customVendors);

        // 简化逻辑：直接添加，不检查重复
        console.log('添加新供应商到列表');
        const updatedVendors = [...customVendors, vendorName];
        setCustomVendors(updatedVendors);
        console.log('更新后的自定义供应商:', updatedVendors);

        // 自动选择新添加的供应商
        try {
          form.setFieldsValue({ vendor: vendorName });
          console.log('设置表单值为:', vendorName);
        } catch (formError) {
          console.error('设置表单值失败:', formError);
        }

        setNewVendorName('');
        setAddVendorModalVisible(false);

        // 显示成功消息
        message.success(`供应商 "${vendorName}" 添加成功！`);
      } else {
        console.log('供应商名称为空，不添加');
        message.warning('请输入供应商名称');
      }
    } catch (error: any) {
      console.error('添加供应商时发生错误:', error);
      message.error(`添加供应商失败: ${error.message || '未知错误'}`);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <span>{channel ? '编辑通道' : '新建通道'}</span>
          {channel && (
            <Tag color={channelTypeLabels[channel.type]?.color}>
              {channelTypeLabels[channel.type]?.text}
            </Tag>
          )}
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      width={1000}
      footer={[
        <Button key="cancel" onClick={onCancel}>取消</Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
          {channel ? '保存' : '创建'}
        </Button>,
      ]}
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'basic',
            label: '基本信息',
            children: (
              <Form form={form} layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="name"
                      label="通道名称"
                      rules={[{ required: true, message: '请输入通道名称' }]}
                    >
                      <Input placeholder="请输入通道名称" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="type"
                      label="通道类型"
                      rules={[{ required: true, message: '请选择通道类型' }]}
                    >
                      <Select
                        placeholder="请选择通道类型"
                        onChange={handleChannelTypeChange}
                        onFocus={() => console.log('🔍 通道类型选择器获得焦点')}
                        onBlur={() => console.log('🔍 通道类型选择器失去焦点')}
                        onOpenChange={(open) => console.log('🔍 通道类型下拉框状态:', open)}
                      >
                        <Option value="sms">短信</Option>
                        <Option value="email">邮件</Option>
                        <Option value="wechat">微信</Option>
                        <Option value="wecom">企业微信</Option>
                        <Option value="dingtalk">钉钉</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="vendor"
                      label="供应商"
                      rules={[{ required: true, message: '请选择或输入供应商' }]}
                    >
                      <Select
                        placeholder="请选择供应商"
                        showSearch
                        filterOption={(input, option) =>
                          (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                        }
                        onChange={handleVendorChange}
                      >
                        {supplierOptions[currentChannelType]?.map((supplier: string) => (
                          <Option key={supplier} value={supplier}>{supplier}</Option>
                        ))}
                        {customVendors.map((supplier: string) => (
                          <Option key={supplier} value={supplier}>{supplier}</Option>
                        ))}
                        <Option value="__add_new__" style={{ color: '#1890ff', fontStyle: 'italic' }}>
                          + 添加新供应商
                        </Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="status"
                      label="通道状态"
                      rules={[{ required: true, message: '请选择通道状态' }]}
                    >
                      <Select placeholder="请选择通道状态">
                        <Option value="normal">正常</Option>
                        <Option value="maintenance">维护中</Option>
                        <Option value="disabled">禁用</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="hasCostTag"
                      label="收费标签"
                      valuePropName="checked"
                    >
                      <Switch
                        checkedChildren="收费"
                        unCheckedChildren="免费"
                        onChange={(checked) => {
                          console.log('收费标签变化:', checked);
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                {/* 收费设置 - 当启用收费标签时显示 */}
                <Form.Item
                  noStyle
                  shouldUpdate={(prevValues, currentValues) => prevValues.hasCostTag !== currentValues.hasCostTag}
                >
                  {({ getFieldValue }) => {
                    const hasCostTag = getFieldValue('hasCostTag');
                    return hasCostTag ? (
                      <div style={{
                        padding: '16px',
                        background: '#f5f5f5',
                        borderRadius: '6px',
                        marginTop: '16px',
                        border: '1px solid #d9d9d9'
                      }}>
                        <h4 style={{ margin: '0 0 16px 0', color: '#1890ff' }}>费用设置</h4>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Form.Item
                              name="costPerMessage"
                              label="单条消息费用(元)"
                              rules={[
                                {
                                  required: true,
                                  message: '请输入单条消息费用',
                                  validator: (_, value) => {
                                    if (!getFieldValue('hasCostTag')) {
                                      return Promise.resolve();
                                    }
                                    if (!value && value !== 0) {
                                      return Promise.reject(new Error('请输入单条消息费用'));
                                    }
                                    if (value < 0) {
                                      return Promise.reject(new Error('费用不能为负数'));
                                    }
                                    return Promise.resolve();
                                  }
                                }
                              ]}
                            >
                              <Input
                                type="number"
                                placeholder="0.05"
                                step="0.0001"
                                min="0"
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="monthlyBudget"
                              label="月度预算(元)"
                              rules={[
                                {
                                  required: true,
                                  message: '请输入月度预算',
                                  validator: (_, value) => {
                                    if (!getFieldValue('hasCostTag')) {
                                      return Promise.resolve();
                                    }
                                    if (!value && value !== 0) {
                                      return Promise.reject(new Error('请输入月度预算'));
                                    }
                                    if (value < 0) {
                                      return Promise.reject(new Error('预算不能为负数'));
                                    }
                                    return Promise.resolve();
                                  }
                                }
                              ]}
                            >
                              <Input
                                type="number"
                                placeholder="1000.00"
                                step="0.01"
                                min="0"
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Form.Item
                              name="balanceAlertThreshold"
                              label="余额警报阈值(元)"
                              rules={[
                                {
                                  required: true,
                                  message: '请输入余额警报阈值',
                                  validator: (_, value) => {
                                    if (!getFieldValue('hasCostTag')) {
                                      return Promise.resolve();
                                    }
                                    if (!value && value !== 0) {
                                      return Promise.reject(new Error('请输入余额警报阈值'));
                                    }
                                    if (value < 0) {
                                      return Promise.reject(new Error('阈值不能为负数'));
                                    }
                                    return Promise.resolve();
                                  }
                                }
                              ]}
                            >
                              <Input
                                type="number"
                                placeholder="100.00"
                                step="0.01"
                                min="0"
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="balanceAlertEnabled"
                              label="启用余额警报"
                              valuePropName="checked"
                            >
                              <Switch
                                checkedChildren="启用"
                                unCheckedChildren="禁用"
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                      </div>
                    ) : null;
                  }}
                </Form.Item>


                {/* 移除基础配置JSON文本框，避免与详细配置重复 */}
              </Form>
            )
          },
          {
            key: 'config',
            label: '详细配置',
            children: (
              <Form form={configForm} layout="vertical">
                <Card title="配置信息" size="small" style={{ marginBottom: 16 }}>
                  {/* 移除配置名称字段，因为通道名称已经足够标识 */}
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="apiUrl"
                        label="接口地址"
                        rules={[
                          {
                            required: currentChannelType !== 'wecom',
                            message: '请输入接口地址'
                          }
                        ]}
                      >
                        <Input
                          placeholder={currentChannelType === 'wecom' ? 'https://qyapi.weixin.qq.com' : 'https://api.example.com'}
                          disabled={currentChannelType === 'wecom'}
                          addonBefore={currentChannelType === 'wecom' ? '企业微信固定地址' : undefined}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="apiMethod"
                        label="请求方法"
                        rules={[
                          {
                            required: currentChannelType !== 'wecom',
                            message: '请选择请求方法'
                          }
                        ]}
                      >
                        <Select disabled={currentChannelType === 'wecom'}>
                          <Option value="GET">GET</Option>
                          <Option value="POST">POST</Option>
                          <Option value="PUT">PUT</Option>
                          <Option value="DELETE">DELETE</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* 企业微信专用配置 */}
                  {currentChannelType === 'wecom' && (
                    <>
                      {/* 核心必选配置 */}
                      <div style={{
                        padding: '16px',
                        background: '#f6ffed',
                        borderRadius: '6px',
                        marginBottom: '16px',
                        border: '1px solid #b7eb8f'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ margin: 0, color: '#52c41a' }}>🔑 核心必选配置</h4>
                          <Space>
                            <Button
                              type="primary"
                              size="small"
                              loading={validationLoading}
                              onClick={validateWecomConfig}
                            >
                              验证配置
                            </Button>
                            <Button
                              type="default"
                              size="small"
                              onClick={() => setTestMessageModalVisible(true)}
                            >
                              发送测试
                            </Button>
                            <Button
                              type="link"
                              icon={<QuestionCircleOutlined />}
                              onClick={() => setWechatHelpVisible(true)}
                              size="small"
                            >
                              配置帮助
                            </Button>
                          </Space>
                        </div>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Form.Item
                              name="corpId"
                              label="企业ID (CorpId)"
                              rules={[{ required: true, message: '请输入企业ID' }]}
                            >
                              <Input placeholder="请输入企业ID，如：ww_xxxxxxxx 或其他格式" />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="agentId"
                              label="应用ID (AgentId)"
                              rules={[{ required: true, message: '请输入应用ID' }]}
                            >
                              <Input placeholder="1000001" />
                            </Form.Item>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={24}>
                            <Form.Item
                              name="secret"
                              label="应用密钥 (Secret)"
                              rules={[{ required: true, message: '请输入应用密钥' }]}
                            >
                              <Input.Password placeholder="请输入应用密钥" />
                            </Form.Item>
                          </Col>
                        </Row>

                        {/* 验证结果显示 */}
                        {validationResult && (
                          <div style={{
                            marginTop: '16px',
                            padding: '12px',
                            borderRadius: '6px',
                            border: `1px solid ${validationResult.success ? '#b7eb8f' : '#ffccc7'}`,
                            background: validationResult.success ? '#f6ffed' : '#fff2f0'
                          }}>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginBottom: '8px'
                            }}>
                              <span style={{
                                color: validationResult.success ? '#52c41a' : '#ff4d4f',
                                fontWeight: 'bold'
                              }}>
                                {validationResult.success ? '✅' : '❌'} 验证结果
                              </span>
                            </div>

                            {/* 成功详情 */}
                            {validationResult.success && validationResult.details.length > 0 && (
                              <div style={{ marginBottom: '8px' }}>
                                {validationResult.details.map((detail, index) => (
                                  <div key={index} style={{
                                    fontSize: '14px',
                                    color: '#52c41a',
                                    marginBottom: '4px'
                                  }}>
                                    {detail}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* 错误信息 */}
                            {!validationResult.success && validationResult.errors.length > 0 && (
                              <div style={{ marginBottom: '8px' }}>
                                {validationResult.errors.map((error, index) => (
                                  <div key={index} style={{
                                    fontSize: '14px',
                                    color: '#ff4d4f',
                                    marginBottom: '4px'
                                  }}>
                                    {error}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 功能必选配置 */}
                      <div style={{
                        padding: '16px',
                        background: '#fff7e6',
                        borderRadius: '6px',
                        marginBottom: '16px',
                        border: '1px solid #ffd591'
                      }}>
                        <h4 style={{ margin: '0 0 16px 0', color: '#fa8c16' }}>⚙️ 功能必选配置</h4>
                        <Row gutter={16}>
                          <Col span={8}>
                            <Form.Item
                              name="safe"
                              label="安全模式"
                              initialValue={0}
                            >
                              <Select placeholder="请选择安全模式（可选）" allowClear>
                                {wecomConfigOptions.safeOptions.map(option => (
                                  <Option key={option.value} value={option.value}>
                                    {option.label}
                                  </Option>
                                ))}
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col span={8}>
                            <Form.Item
                              name="enableDuplicateCheck"
                              label="重复消息检查"
                              initialValue={0}
                            >
                              <Select placeholder="请选择是否开启（可选）" allowClear>
                                {wecomConfigOptions.duplicateCheckOptions.map(option => (
                                  <Option key={option.value} value={option.value}>
                                    {option.label}
                                  </Option>
                                ))}
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col span={8}>
                            <Form.Item
                              name="duplicateCheckInterval"
                              label="重复检查间隔(秒)"
                              initialValue={1800}
                            >
                              <Input
                                type="number"
                                placeholder="1800"
                                min="0"
                                max="14400"
                                addonAfter="秒"
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                      </div>

                      {/* 可选配置 */}
                      <div style={{
                        padding: '16px',
                        background: '#f0f0f0',
                        borderRadius: '6px',
                        marginBottom: '16px',
                        border: '1px solid #d9d9d9'
                      }}>
                        <h4 style={{ margin: '0 0 16px 0', color: '#666' }}>🔧 可选配置</h4>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Form.Item
                              name="securityLevel"
                              label="安全级别"
                              initialValue="plain"
                            >
                              <Select
                                placeholder="请选择安全级别（可选）"
                                allowClear
                              >
                                {wecomConfigOptions.securityLevels.map(option => (
                                  <Option key={option.value} value={option.value}>
                                    {option.label}
                                  </Option>
                                ))}
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="supportedMessageTypes"
                              label="支持的消息类型"
                              initialValue={['text']}
                            >
                              <Select
                                mode="multiple"
                                placeholder="请选择支持的消息类型（可选）"
                                options={wecomConfigOptions.messageTypes}
                                allowClear
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Form.Item
                              name="token"
                              label="Token (回调时使用)"
                            >
                              <Input placeholder="用于验证的Token" />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="encodingAESKey"
                              label="EncodingAESKey (回调时使用)"
                            >
                              <Input placeholder="用于加密的EncodingAESKey" />
                            </Form.Item>
                          </Col>
                        </Row>
                      </div>
                    </>
                  )}

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="configStatus" label="配置状态" valuePropName="checked">
                        <Switch checkedChildren="启用" unCheckedChildren="禁用" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="remark" label="备注">
                        <Input placeholder="请输入备注说明（可选）" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>

                {/* 参数配置 - 仅在非企业微信通道时显示 */}
                {currentChannelType !== 'wecom' && (
                  <Card
                    title={
                      <Space>
                        <span>参数配置</span>
                        <Button
                          type="link"
                          size="small"
                          icon={<PlusOutlined />}
                          onClick={() => {
                            const currentParams = configForm.getFieldValue('params') || [];
                            configForm.setFieldsValue({
                              params: [...currentParams, { key: '', value: '', isSensitive: false }],
                            });
                          }}
                        >
                          添加参数
                        </Button>
                      </Space>
                    }
                    size="small"
                  >
                    <Form.List name="params">
                      {(fields, { remove }) => (
                        <>
                          {fields.map(({ key, name, ...restField }) => (
                            <div key={key} style={{ marginBottom: 16, padding: 16, border: '1px solid #f0f0f0', borderRadius: 4 }}>
                              <Row gutter={16}>
                                <Col span={8}>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'key']}
                                    rules={[{ required: true, message: '请输入参数名' }]}
                                  >
                                    <Input placeholder="参数名称" />
                                  </Form.Item>
                                </Col>
                                <Col span={10}>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'value']}
                                    rules={[{ required: true, message: '请输入参数值' }]}
                                  >
                                    <Input.Password
                                      placeholder="参数值"
                                      iconRender={(visible) =>
                                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                      }
                                    />
                                  </Form.Item>
                                </Col>
                                <Col span={4}>
                                  <Space>
                                    <Form.Item
                                      {...restField}
                                      name={[name, 'isSensitive']}
                                      valuePropName="checked"
                                    >
                                      <Switch size="small" checkedChildren="敏感" unCheckedChildren="普通" />
                                    </Form.Item>
                                    <Button
                                      type="link"
                                      danger
                                      size="small"
                                      icon={<DeleteOutlined />}
                                      onClick={() => remove(name)}
                                    />
                                  </Space>
                                </Col>
                              </Row>
                            </div>
                          ))}
                        </>
                      )}
                    </Form.List>
                  </Card>
                )}
              </Form>
            )
          }
        ]}
      />

      {/* 添加新供应商弹窗 */}
      <Modal
        title="添加新供应商"
        open={addVendorModalVisible}
        onCancel={() => {
          setAddVendorModalVisible(false);
          setNewVendorName('');
        }}
        onOk={handleAddVendor}
        okText="添加"
        cancelText="取消"
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: 0 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
              供应商名称
            </label>
            <Input
              value={newVendorName}
              onChange={(e) => {
                console.log('输入变化:', e.target.value);
                setNewVendorName(e.target.value);
              }}
              placeholder="请输入供应商名称"
              onPressEnter={handleAddVendor}
            />
          </div>
        </div>
      </Modal>

      {/* 企业微信配置帮助弹窗 */}
      <WeChatConfigHelp
        visible={wechatHelpVisible}
        onClose={() => setWechatHelpVisible(false)}
      />

      {/* 测试消息发送弹窗 */}
      <Modal
        title="发送测试消息"
        open={testMessageModalVisible}
        onCancel={() => {
          setTestMessageModalVisible(false);
          setTestUserId('');
        }}
        onOk={sendTestMessage}
        okText="发送"
        cancelText="取消"
        confirmLoading={validationLoading}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: 0 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
              测试用户ID
            </label>
            <Input
              value={testUserId}
              onChange={(e) => setTestUserId(e.target.value)}
              placeholder="请输入企业微信用户ID（如：zhangsan）"
              onPressEnter={sendTestMessage}
            />
          </div>
          <div style={{
            marginTop: '8px',
            fontSize: '12px',
            color: '#666',
            background: '#f5f5f5',
            padding: '8px',
            borderRadius: '4px'
          }}>
            <div><strong>说明：</strong></div>
            <div>• 用户ID必须是企业微信中的有效用户</div>
            <div>• 应用可见范围必须包含该用户</div>
            <div>• 测试消息将发送到该用户的企业微信</div>
          </div>
        </div>
      </Modal>
    </Modal>
  );
};

export default EnhancedChannelForm;
