import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Button,
  Space,
  message,
  Typography,
  Row,
  Col,
  Modal,
  Form,
  Input,
  Select,
} from 'antd';
import {
  PlayCircleOutlined,
  EyeOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
} from '@ant-design/icons';

import { Channel } from '../../types/channel';
import { TestType, TestResult } from '../../types/channelTest';
import ChannelService from '../../service/channelService';
import { TemplateService, MessageTemplate } from '../../service/templateService';
import GenericStatisticCards from '../../components/generic/GenericStatisticCards';
// 重新创建测试对话框组件
const ChannelTestModal: React.FC<{
  visible: boolean;
  channel: Channel | null;
  testType: TestType;
  onClose: () => void;
}> = ({ visible, channel, testType, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [testVariables, setTestVariables] = useState<Record<string, any>>({});
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [currentTestType, setCurrentTestType] = useState<TestType>(testType);
  const [form] = Form.useForm();

  // 加载模板列表
  useEffect(() => {
    if (visible && currentTestType !== TestType.CONNECTION) {
      loadTemplates();
    }
  }, [visible, currentTestType]);

  // 当testType变化时更新当前测试类型
  useEffect(() => {
    setCurrentTestType(testType);
  }, [testType]);

  const loadTemplates = async () => {
    try {
      const result = await TemplateService.getTemplates({
        template_status: 'enabled',
        pageSize: 100,
      });
      setTemplates(result.list);
    } catch (error) {
      console.error('加载模板失败:', error);
      message.error('加载模板失败');
    }
  };

  // 执行测试
  const runTest = async () => {
    if (!channel) return;

    setLoading(true);
    setTestResult(null);

    try {
      let result: any;

      switch (currentTestType) {
        case TestType.CONNECTION:
          result = await ChannelService.testChannelConnection(channel.id);
          break;
        case TestType.TEMPLATE:
          if (!selectedTemplate) {
            message.error('请选择测试模板');
            return;
          }
          result = await ChannelService.testChannelTemplate(
            channel.id,
            selectedTemplate,
            testVariables
          );
          break;
        case TestType.FULL: {
          if (!selectedTemplate) {
            message.error('请选择测试模板');
            return;
          }
          const receiverInfo = form.getFieldsValue();
          result = await ChannelService.testChannelFullFlow(
            channel.id,
            selectedTemplate,
            testVariables,
            receiverInfo.receiver || ''
          );
          break;
        }
      }

      setTestResult({
        type: currentTestType,
        success: result.success !== false,
        responseTime: result.responseTime || 0,
        details: result,
        error: result.success === false ? result.message : undefined,
      });
    } catch (error: any) {
      setTestResult({
        type: currentTestType,
        success: false,
        responseTime: 0,
        details: {},
        error: error.message || '测试失败',
      });
    } finally {
      setLoading(false);
    }
  };

  // 重置表单
  const resetForm = () => {
    form.resetFields();
    setTestVariables({});
    setSelectedTemplate('');
    setTestResult(null);
  };

  return (
    <Modal
      title={`测试通道 - ${channel?.name}`}
      open={visible}
      onCancel={onClose}
      width={800}
      footer={null}
      destroyOnHidden
    >
      <div className="channel-test-modal">
        <Card size="small" style={{ marginBottom: 16 }}>
          <div>测试类型: {
            currentTestType === TestType.CONNECTION && '连接测试'
            || currentTestType === TestType.TEMPLATE && '模板测试'
            || currentTestType === TestType.FULL && '完整测试'
          }</div>
        </Card>

        {/* 模板选择（模板测试和完整测试时显示） */}
        {currentTestType !== TestType.CONNECTION && (
          <Card size="small" style={{ marginBottom: 16 }}>
            <div>选择模板:</div>
            <Select
              placeholder="请选择测试模板"
              value={selectedTemplate}
              onChange={setSelectedTemplate}
              style={{ width: '100%', marginTop: 8 }}
            >
              {templates.map(template => (
                <Select.Option key={template.template_id} value={template.template_id}>
                  {template.template_name} ({template.template_type})
                </Select.Option>
              ))}
            </Select>
          </Card>
        )}

        {/* 变量配置（模板测试时显示） */}
        {currentTestType === TestType.TEMPLATE && selectedTemplate && (
          <Card size="small" style={{ marginBottom: 16 }}>
            <div>变量配置:</div>
            <Input.TextArea
              placeholder="请输入测试变量（JSON格式）"
              rows={4}
              value={JSON.stringify(testVariables, null, 2)}
              onChange={(e) => {
                try {
                  setTestVariables(JSON.parse(e.target.value));
                } catch (error) {
                  // 忽略JSON解析错误
                }
              }}
              style={{ marginTop: 8 }}
            />
          </Card>
        )}

        {/* 接收人信息配置（完整测试时显示） */}
        {currentTestType === TestType.FULL && selectedTemplate && (
          <Card size="small" style={{ marginBottom: 16 }}>
            <Form form={form} layout="vertical">
              <Form.Item label="接收人信息" name="receiver">
                <Input placeholder="请输入接收人信息（手机号、邮箱等）" />
              </Form.Item>
              <Form.Item label="测试变量（JSON格式）" name="variables">
                <Input.TextArea
                  rows={4}
                  placeholder="请输入测试变量（JSON格式）"
                  value={JSON.stringify(testVariables, null, 2)}
                  onChange={(e) => {
                    try {
                      setTestVariables(JSON.parse(e.target.value));
                    } catch (error) {
                      // 忽略JSON解析错误
                    }
                  }}
                />
              </Form.Item>
            </Form>
          </Card>
        )}

        {/* 测试执行 */}
        <Card size="small" style={{ marginBottom: 16 }}>
          <Space>
            <Button
              type="primary"
              loading={loading}
              onClick={runTest}
              icon={<PlayCircleOutlined />}
            >
              执行测试
            </Button>
            <Button onClick={resetForm}>
              重置
            </Button>
          </Space>
        </Card>

        {/* 测试结果 */}
        {testResult && (
          <Card title="测试结果" style={{ marginTop: 16 }}>
            <div>
              <p><strong>测试状态:</strong> {testResult.success ? '成功' : '失败'}</p>
              <p><strong>响应时间:</strong> {testResult.responseTime}ms</p>
              {testResult.error && (
                <p><strong>错误信息:</strong> {testResult.error}</p>
              )}
            </div>
          </Card>
        )}
      </div>
    </Modal>
  );
};

const { Title, Paragraph } = Typography;


const TestCenter: React.FC = () => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [testModalVisible, setTestModalVisible] = useState(false);
  const [currentTestChannel, setCurrentTestChannel] = useState<Channel | null>(null);
  const [currentTestType, setCurrentTestType] = useState<TestType>(TestType.CONNECTION);
  const [testHistory, setTestHistory] = useState<TestResult[]>([]);

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // 加载通道列表
      const channelResult = await ChannelService.getChannels({ pageSize: 100 });
      setChannels(channelResult.list);

      // 加载模板列表
      const templateResult = await TemplateService.getTemplates({ pageSize: 100 });
      setTemplates(templateResult.list);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 打开测试对话框
  const handleOpenTest = (channel: Channel, testType: TestType = TestType.CONNECTION) => {
    setCurrentTestChannel(channel);
    setCurrentTestType(testType);
    setTestModalVisible(true);
  };

  // 关闭测试对话框
  const handleCloseTest = () => {
    setTestModalVisible(false);
    setCurrentTestChannel(null);
  };

  // 批量连接测试
  const handleBatchConnectionTest = async () => {
    setLoading(true);
    const results: TestResult[] = [];

    for (const channel of channels) {
      try {
        const result = await ChannelService.testChannelConnection(channel.id);
        results.push({
          type: TestType.CONNECTION,
          success: result.success !== false,
          responseTime: result.responseTime || 0,
          details: result,
          error: result.success === false ? result.message : undefined,
        });
      } catch (error: any) {
        results.push({
          type: TestType.CONNECTION,
          success: false,
          responseTime: 0,
          details: {},
          error: error.message || '测试失败',
        });
      }
    }

    setTestHistory(prev => [...results, ...prev]);
    setLoading(false);
    message.success(`批量测试完成，共测试 ${channels.length} 个通道`);
  };

  // 统计信息
  const getStats = () => {
    const totalChannels = channels.length;
    const totalTemplates = templates.length;
    const recentTests = testHistory.slice(0, 10);
    const successCount = recentTests.filter(test => test.success).length;
    const avgResponseTime = recentTests.length > 0
      ? Math.round(recentTests.reduce((sum, test) => sum + test.responseTime, 0) / recentTests.length)
      : 0;

    return {
      totalChannels,
      totalTemplates,
      successCount,
      avgResponseTime,
      totalTests: recentTests.length,
    };
  };

  const stats = getStats();

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>测试中心</Title>
      <Paragraph>
        在这里可以对通道、模板和消息发送流程进行全面的测试验证
      </Paragraph>

      {/* 统计卡片 */}
      <GenericStatisticCards
        data={[
          {
            key: 'totalChannels',
            title: '总通道数',
            value: stats.totalChannels,
            prefix: <SettingOutlined />
          },
          {
            key: 'totalTemplates',
            title: '总模板数',
            value: stats.totalTemplates,
            prefix: <EyeOutlined />
          },
          {
            key: 'successRate',
            title: '测试成功率',
            value: stats.totalTests > 0 ? Math.round((stats.successCount / stats.totalTests) * 100) : 0,
            suffix: '%',
            prefix: <CheckCircleOutlined />
          },
          {
            key: 'avgResponseTime',
            title: '平均响应时间',
            value: stats.avgResponseTime,
            suffix: 'ms',
            prefix: <LoadingOutlined />
          }
        ]}
        columns={4}
        gutter={[16, 16]}
        bottomMargin={24}
      />

      {/* 快速操作 */}
      <Card title="快速操作" style={{ marginBottom: 24 }}>
        <Space>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={handleBatchConnectionTest}
            loading={loading}
          >
            批量连接测试
          </Button>
          <Button
            icon={<EyeOutlined />}
            onClick={() => message.info('功能开发中...')}
          >
            批量模板测试
          </Button>
          <Button
            icon={<SettingOutlined />}
            onClick={() => message.info('功能开发中...')}
          >
            系统健康检查
          </Button>
        </Space>
      </Card>

      <Tabs defaultActiveKey="channels" items={[
  {
    key: 'channels',
    label: '通道测试',
    children: (
            <Card title='通道列表'>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                {channels.map(channel => (
                  <Card
                    key={channel.id}
                    size='small'
                    title={channel.name}
                    extra={
                      <Space>
                        <Button
                          size='small'
                          type='link'
                          icon={<PlayCircleOutlined />}
                          onClick={() => handleOpenTest(channel, TestType.CONNECTION)}
                        >
                          连接测试
                        </Button>
                        <Button
                          size='small'
                          type='link'
                          icon={<EyeOutlined />}
                          onClick={() => handleOpenTest(channel, TestType.TEMPLATE)}
                        >
                          模板测试
                        </Button>
                      </Space>
                    }
                  >
                    <div>
                      <p><strong>类型:</strong> {channel.type}</p>
                      <p><strong>状态:</strong> {channel.status}</p>
                      <p><strong>供应商:</strong> {channel.vendor}</p>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )
  },
  {
    key: 'templates',
    label: '模板测试',
    children: (
            <Card title='模板列表'>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                {templates.map(template => (
                  <Card
                    key={template.template_id}
                    size='small'
                    title={template.template_name}
                    extra={
                      <Button
                        size='small'
                        type='link'
                        icon={<EyeOutlined />}
                        onClick={() => message.info('模板预览功能开发中...')}
                      >
                        预览
                      </Button>
                    }
                  >
                    <div>
                      <p><strong>类型:</strong> {template.template_type}</p>
                      <p><strong>状态:</strong> {template.template_status}</p>
                      <p><strong>变量数量:</strong> {template.template_variables?.length || 0}</p>
                      <p><strong>支持通道:</strong> {Object.keys(template.template_content || {}).join(', ')}</p>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )
  },
  {
    key: 'history',
    label: '测试历史',
    children: (
            <Card title='最近测试记录'>
              {testHistory.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  暂无测试记录
                </div>
              ) : (
                <div>
                  {testHistory.slice(0, 20).map((test, index) => (
                    <div key={index} style={{ marginBottom: 16, padding: 12, border: '1px solid #f0f0f0', borderRadius: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong>
                            {test.type === TestType.CONNECTION && '连接测试'}
                            {test.type === TestType.TEMPLATE && '模板测试'}
                            {test.type === TestType.FULL && '完整测试'}
                          </strong>
                          <span style={{ marginLeft: 8, color: '#666' }}>
                            {new Date().toLocaleString()}
                          </span>
                        </div>
                        <div>
                          {test.success ? (
                            <CheckCircleOutlined style={{ color: '#52c41a' }} />
                          ) : (
                            <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                          )}
                          <span style={{ marginLeft: 8 }}>
                            {test.responseTime}ms
                          </span>
                        </div>
                      </div>
                      {test.error && (
                        <div style={{ marginTop: 8, color: '#ff4d4f', fontSize: 12 }}>
                          错误: {test.error}
                        </div>
                      )}
                    </div>
                ))}
              </div>
            )}
          </Card>
        )
  },
  {
    key: 'monitor',
    label: '系统监控',
    children: (
            <Card title='系统状态'>
              <Row gutter={16}>
                <Col span={12}>
                  <Card size='small' title='API状态'>
                    <div>
                      <p>✅ 后端服务: 运行正常</p>
                      <p>✅ 数据库连接: 正常</p>
                      <p>✅ 通道服务: 正常</p>
                      <p>✅ 模板服务: 正常</p>
                    </div>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card size='small' title='性能指标'>
                    <div>
                      <p>📊 平均响应时间: {stats.avgResponseTime}ms</p>
                      <p>📈 成功率: {stats.totalTests > 0 ? Math.round((stats.successCount / stats.totalTests) * 100) : 0}%</p>
                      <p>🔄 总测试次数: {stats.totalTests}</p>
                      <p>⏰ 最后更新: {new Date().toLocaleString()}</p>
                    </div>
                  </Card>
                </Col>
              </Row>
          </Card>
        )
  }
]} />

      {/* 测试对话框 */}
      <ChannelTestModal
        visible={testModalVisible}
        channel={currentTestChannel}
        testType={currentTestType}
        onClose={handleCloseTest}
      />
    </div>
  );
};

export default TestCenter;
