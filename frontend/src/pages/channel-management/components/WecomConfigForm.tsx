import React, { useState, useCallback, useEffect } from 'react';
import { Form, Input, Button, Card, Alert, Progress, Tooltip, Switch, Collapse, Space, Tag, Divider } from 'antd';
import { InfoCircleOutlined, CloudOutlined, ApiOutlined, SafetyCertificateOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { wecomValidationService, ValidationResult, ValidationOptions } from './WecomValidationService';
import { message } from '../../../utils/message';

const { Panel } = Collapse;

interface WecomConfigFormProps {
  onValidationSuccess?: (config: any, result: ValidationResult) => void;
  onValidationError?: (config: any, result: ValidationResult) => void;
  initialConfig?: any;
}

interface ConfigFormData {
  corpId: string;
  agentId: string;
  secret: string;
  testUserId?: string;
}

interface ValidationState {
  isValidating: boolean;
  progress: number;
  currentStep: string;
  result: ValidationResult | null;
  showAdvanced: boolean;
}

const WecomConfigForm: React.FC<WecomConfigFormProps> = ({
  onValidationSuccess,
  onValidationError,
  initialConfig
}) => {
  const [form] = Form.useForm<ConfigFormData>();
  const [validationState, setValidationState] = useState<ValidationState>({
    isValidating: false,
    progress: 0,
    currentStep: '',
    result: null,
    showAdvanced: false
  });

  // 验证选项状态
  const [validationOptions, setValidationOptions] = useState<ValidationOptions>({
    useThirdParty: false,
    useTencentProxy: true, // 默认启用腾讯云代理
    enableRetry: true,
    maxRetries: 3,
    enableCache: true
  });

  const [isTesting, setIsTesting] = useState(false);

  // 初始化表单数据
  useEffect(() => {
    if (initialConfig) {
      form.setFieldsValue(initialConfig);
    }
  }, [initialConfig, form]);

  // 模拟验证进度
  const simulateProgress = useCallback((steps: string[]) => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < steps.length) {
        setValidationState(prev => ({
          ...prev,
          progress: Math.round(((currentIndex + 1) / steps.length) * 100),
          currentStep: steps[currentIndex]
        }));
        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, 1000);
    return interval;
  }, []);

  // 验证配置
  const handleValidation = useCallback(async () => {
    try {
      await form.validateFields();
      const config = form.getFieldsValue();

      setValidationState(prev => ({
        ...prev,
        isValidating: true,
        progress: 0,
        result: null
      }));

      // 模拟验证步骤
      const steps = [
        '正在验证基础配置...',
        validationOptions.useTencentProxy ? '正在测试腾讯云代理连接...' : '正在测试网络连接...',
        '正在获取Access Token...',
        '正在验证应用权限...',
        '正在检查消息格式...'
      ];

      const progressInterval = simulateProgress(steps);

      try {
        const result = await wecomValidationService.validateWecomConfig(config, validationOptions);
        
        clearInterval(progressInterval);
        
        setValidationState(prev => ({
          ...prev,
          isValidating: false,
          progress: 100,
          currentStep: '验证完成',
          result
        }));

        if (result.success) {
          message.success(`验证成功！${result.details.join(' ')}`);
          onValidationSuccess?.(config, result);
        } else {
          message.error(`验证失败：${result.errors.join('; ')}`);
          onValidationError?.(config, result);
        }

        // 显示性能信息
        if (result.performance) {
          console.log(`🚀 验证耗时: ${result.performance.duration}ms`);
          result.performance.steps.forEach(step => {
            console.log(`📊 ${step.name}: ${step.duration}ms`);
          });
        }

      } catch (error: any) {
        clearInterval(progressInterval);
        setValidationState(prev => ({
          ...prev,
          isValidating: false,
          progress: 0,
          currentStep: '',
          result: {
            success: false,
            details: [],
            errors: [`验证异常: ${error.message}`]
          }
        }));
        message.error(`验证异常: ${error.message}`);
      }

    } catch (validationError) {
      message.error('请检查表单输入');
    }
  }, [form, validationOptions, simulateProgress, onValidationSuccess, onValidationError]);

  // 发送测试消息
  const handleTestMessage = useCallback(async () => {
    try {
      await form.validateFields(['corpId', 'agentId', 'secret', 'testUserId']);
      const config = form.getFieldsValue();

      if (!config.testUserId) {
        message.error('请输入测试用户ID');
        return;
      }

      setIsTesting(true);
      message.info('正在发送测试消息...');

      try {
        const result = await wecomValidationService.sendTestMessage(
          config, 
          config.testUserId, 
          validationOptions
        );

        if (result.success) {
          message.success(`测试消息发送成功！${result.details.join(' ')}`);
        } else {
          message.error(`测试消息发送失败：${result.errors.join('; ')}`);
          
          // 显示警告信息
          if (result.warnings && result.warnings.length > 0) {
            result.warnings.forEach(warning => {
              message.warning(warning);
            });
          }
        }

      } catch (error: any) {
        message.error(`测试消息发送异常: ${error.message}`);
      } finally {
        setIsTesting(false);
      }

    } catch (validationError) {
      message.error('请检查表单输入');
    }
  }, [form, validationOptions]);

  // 渲染验证结果
  const renderValidationResult = () => {
    const { result } = validationState;
    if (!result) return null;

    return (
      <Card 
        title={
          <Space>
            {result.success ? '✅ 验证成功' : '❌ 验证失败'}
            {result.performance && (
              <Tag color="blue">耗时: {result.performance.duration}ms</Tag>
            )}
          </Space>
        }
        size="small"
        style={{ marginTop: 16 }}
      >
        {/* 成功信息 */}
        {result.details.length > 0 && (
          <Alert
            type="success"
            message="验证详情"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {result.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            }
            style={{ marginBottom: 8 }}
          />
        )}

        {/* 警告信息 */}
        {result.warnings && result.warnings.length > 0 && (
          <Alert
            type="warning"
            message="注意事项"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {result.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            }
            style={{ marginBottom: 8 }}
          />
        )}

        {/* 错误信息 */}
        {result.errors.length > 0 && (
          <Alert
            type="error"
            message="错误信息"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {result.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            }
            style={{ marginBottom: 8 }}
          />
        )}

        {/* 性能详情 */}
        {result.performance && validationState.showAdvanced && (
          <Collapse size="small">
            <Panel header="性能详情" key="performance">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>总耗时: {result.performance.duration}ms</div>
                {result.performance.steps.map((step, index) => (
                  <div key={index}>
                    {step.name}: {step.duration}ms
                  </div>
                ))}
              </Space>
            </Panel>
          </Collapse>
        )}
      </Card>
    );
  };

  return (
    <Card title="企业微信通道配置" extra={
      <Space>
        <Tooltip title="显示高级选项">
          <Button 
            type="link" 
            icon={<InfoCircleOutlined />}
            onClick={() => setValidationState(prev => ({ ...prev, showAdvanced: !prev.showAdvanced }))}
          >
            高级选项
          </Button>
        </Tooltip>
      </Space>
    }>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleValidation}
        autoComplete="off"
      >
        {/* 基础配置 */}
        <Form.Item
          label={
            <Space>
              企业ID (Corp ID)
              <Tooltip title="企业微信管理后台 -> 我的企业 -> 企业信息 -> 企业ID">
                <InfoCircleOutlined />
              </Tooltip>
            </Space>
          }
          name="corpId"
          rules={[
            { required: true, message: '请输入企业ID' },
            { pattern: /^[a-zA-Z0-9_-]{3,64}$/, message: '企业ID格式错误，只能包含字母、数字、下划线和连字符，长度3-64位' }
          ]}
        >
          <Input 
            placeholder="例如: ww1234567890abcdef" 
            prefix={<ApiOutlined />}
          />
        </Form.Item>

        <Form.Item
          label={
            <Space>
              应用ID (Agent ID)
              <Tooltip title="企业微信管理后台 -> 应用管理 -> 自建应用 -> 应用ID">
                <InfoCircleOutlined />
              </Tooltip>
            </Space>
          }
          name="agentId"
          rules={[
            { required: true, message: '请输入应用ID' },
            { pattern: /^\d+$/, message: '应用ID必须是数字' }
          ]}
        >
          <Input 
            placeholder="例如: 1000001" 
            prefix={<ApiOutlined />}
          />
        </Form.Item>

        <Form.Item
          label={
            <Space>
              应用密钥 (Secret)
              <Tooltip title="企业微信管理后台 -> 应用管理 -> 自建应用 -> Secret">
                <InfoCircleOutlined />
              </Tooltip>
            </Space>
          }
          name="secret"
          rules={[
            { required: true, message: '请输入应用密钥' },
            { min: 10, message: '应用密钥长度至少10位' }
          ]}
        >
          <Input.Password 
            placeholder="请输入应用密钥" 
            prefix={<SafetyCertificateOutlined />}
          />
        </Form.Item>

        {/* 高级选项 */}
        {validationState.showAdvanced && (
          <Card 
            title={
              <Space>
                <ThunderboltOutlined />
                验证选项
              </Space>
            }
            size="small" 
            style={{ marginBottom: 16, backgroundColor: '#f8f9fa' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Space>
                  <CloudOutlined style={{ color: '#1890ff' }} />
                  <Switch
                    checked={validationOptions.useTencentProxy}
                    onChange={(checked) => setValidationOptions(prev => ({ ...prev, useTencentProxy: checked }))}
                  />
                  <span>启用腾讯云代理服务</span>
                  <Tooltip title="使用腾讯云代理绕过IP白名单限制，提高成功率">
                    <InfoCircleOutlined />
                  </Tooltip>
                </Space>
                {validationOptions.useTencentProxy && (
                  <div style={{ marginLeft: 24, marginTop: 4, fontSize: '12px', color: '#666' }}>
                    🚀 推荐选项：绕过IP白名单限制，提高验证成功率
                  </div>
                )}
              </div>

              <div>
                <Space>
                  <Switch
                    checked={validationOptions.useThirdParty}
                    onChange={(checked) => setValidationOptions(prev => ({ ...prev, useThirdParty: checked }))}
                  />
                  <span>使用第三方服务</span>
                  <Tooltip title="使用第三方企业微信服务（实验性功能）">
                    <InfoCircleOutlined />
                  </Tooltip>
                </Space>
              </div>

              <div>
                <Space>
                  <Switch
                    checked={validationOptions.enableRetry}
                    onChange={(checked) => setValidationOptions(prev => ({ ...prev, enableRetry: checked }))}
                  />
                  <span>启用智能重试</span>
                  <Tooltip title="网络异常时自动重试，提高验证稳定性">
                    <InfoCircleOutlined />
                  </Tooltip>
                </Space>
              </div>

              <div>
                <Space>
                  <Switch
                    checked={validationOptions.enableCache}
                    onChange={(checked) => setValidationOptions(prev => ({ ...prev, enableCache: checked }))}
                  />
                  <span>启用结果缓存</span>
                  <Tooltip title="缓存验证结果5分钟，避免重复验证">
                    <InfoCircleOutlined />
                  </Tooltip>
                </Space>
              </div>

              {validationOptions.enableRetry && (
                <div style={{ marginLeft: 16 }}>
                  <Space>
                    <span>最大重试次数:</span>
                    <Input
                      type="number"
                      min={1}
                      max={5}
                      value={validationOptions.maxRetries}
                      onChange={(e) => setValidationOptions(prev => ({ 
                        ...prev, 
                        maxRetries: parseInt(e.target.value) || 3 
                      }))}
                      style={{ width: 80 }}
                    />
                  </Space>
                </div>
              )}
            </Space>
          </Card>
        )}

        {/* 验证进度 */}
        {validationState.isValidating && (
          <Card size="small" style={{ marginBottom: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>{validationState.currentStep}</div>
              <Progress 
                percent={validationState.progress} 
                status={validationState.progress === 100 ? 'success' : 'active'}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
            </Space>
          </Card>
        )}

        {/* 操作按钮 */}
        <Space style={{ width: '100%', justifyContent: 'center' }}>
          <Button 
            type="primary" 
            htmlType="submit"
            loading={validationState.isValidating}
            disabled={validationState.isValidating}
            size="large"
          >
            {validationState.isValidating ? '验证中...' : '验证配置'}
          </Button>
        </Space>

        {/* 测试消息区域 */}
        {validationState.result?.success && (
          <Card 
            title="发送测试消息" 
            size="small" 
            style={{ marginTop: 16, backgroundColor: '#f0f9ff' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Form.Item
                label="测试用户ID"
                name="testUserId"
                style={{ marginBottom: 8 }}
                rules={[
                  { required: true, message: '请输入测试用户ID' }
                ]}
              >
                <Input 
                  placeholder="请输入企业微信用户ID，如: zhangsan" 
                  disabled={isTesting}
                />
              </Form.Item>
              
              <Button 
                type="default"
                onClick={handleTestMessage}
                loading={isTesting}
                disabled={isTesting}
                block
              >
                {isTesting ? '发送中...' : '发送测试消息'}
              </Button>
            </Space>
          </Card>
        )}

        {/* 验证结果 */}
        {renderValidationResult()}
      </Form>

      <Divider />
      
      {/* 帮助信息 */}
      <Alert
        type="info"
        message="配置提示"
        description={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>🚀 <strong>推荐</strong>：启用腾讯云代理服务，可绕过IP白名单限制</li>
            <li>📋 企业ID和应用密钥请从企业微信管理后台获取</li>
            <li>🔒 应用密钥仅用于验证，不会保存或传输</li>
            <li>⚡ 启用缓存可避免重复验证，提升响应速度</li>
            <li>🔄 智能重试机制可在网络不稳定时自动重试</li>
          </ul>
        }
        showIcon
      />
    </Card>
  );
};

export default WecomConfigForm;





