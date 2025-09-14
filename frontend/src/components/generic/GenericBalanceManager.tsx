import { message } from '../../utils/message';
import React, { useState, useEffect, useCallback } from 'react';
import { Modal, Form, InputNumber, Select, Button, Card, Row, Col, Statistic, Table, Tag, Input, Switch, Divider, Space } from 'antd';
import { WalletOutlined, AlertOutlined, SettingOutlined } from '@ant-design/icons';
import { apiClient } from '../../config/netConfig';

const { Option } = Select;

interface BalanceManagerProps {
  channelId: string;
  channelName: string;
  currentBalance: number;
  onBalanceUpdate: () => void;
}

interface BalanceRecord {
  id: string;
  channelId: string;
  channelName: string;
  operationType: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  operatorId: string;
  createdAt: string;
}

interface BalanceAlert {
  alertId: string;
  channelId: string;
  channelName: string;
  alertType: 'low_balance' | 'budget_exceeded' | 'usage_warning';
  currentBalance: number;
  thresholdValue: number;
  alertMessage: string;
  isResolved: boolean;
  createdTime: string;
}

interface BalanceStatistics {
  totalChannels: number;
  enabledAlerts: number;
  lowBalanceChannels: number;
  overBudgetChannels: number;
  totalBalance: string;
  totalBudget: string;
  totalUsage: string;
  usagePercentage: string;
}

interface ChannelSettings {
  costPerMessage: number;
  balanceAlertThreshold: number;
  balanceAlertEnabled: boolean;
  monthlyBudget: number;
}

const GenericBalanceManager: React.FC<BalanceManagerProps> = ({
  channelId,
  channelName,
  currentBalance,
  onBalanceUpdate
}) => {
  const [balanceModalVisible, setBalanceModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [alertsModalVisible, setAlertsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [settingsForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState<BalanceAlert[]>([]);
  const [_statistics, setStatistics] = useState<BalanceStatistics | null>(null);
  const [records, setRecords] = useState<BalanceRecord[]>([]);
  const [recordsModalVisible, setRecordsModalVisible] = useState(false);
  const [channelSettings, setChannelSettings] = useState<ChannelSettings>({
    costPerMessage: 0,
    balanceAlertThreshold: 100,
    balanceAlertEnabled: true,
    monthlyBudget: 0
  });

  // 获取通道设置
  const fetchChannelSettings = useCallback(async () => {
    try {
      const response = await apiClient.get(`/channel/${channelId}`);
      if (response.data.code === 200) {
        const channel = response.data.data;
        setChannelSettings({
          costPerMessage: channel.costPerMessage || 0,
          balanceAlertThreshold: channel.balanceAlertThreshold || 100,
          balanceAlertEnabled: channel.balanceAlertEnabled !== false,
          monthlyBudget: channel.monthlyBudget || 0
        });
        // 设置表单初始值
        settingsForm.setFieldsValue({
          costPerMessage: channel.costPerMessage || 0,
          balanceAlertThreshold: channel.balanceAlertThreshold || 100,
          balanceAlertEnabled: channel.balanceAlertEnabled !== false,
          monthlyBudget: channel.monthlyBudget || 0
        });
      }
    } catch (error) {
      console.error('获取通道设置失败:', error);
    }
  }, [channelId, settingsForm]);

  // 获取余额警报列表
  const fetchAlerts = async () => {
    try {
      const response = await apiClient.get('/balance/alerts');
      if (response.data.code === 200) {
        setAlerts(response.data.data.list);
      }
    } catch (error) {
      console.error('获取余额警报失败:', error);
    }
  };

  // 获取余额统计
  const fetchStatistics = async () => {
    try {
      const response = await apiClient.get('/balance/statistics');
      if (response.data.code === 200) {
        setStatistics(response.data.data);
      }
    } catch (error) {
      console.error('获取余额统计失败:', error);
    }
  };

  // 获取充值记录
  const fetchRecords = async () => {
    try {
      const response = await apiClient.get(`/balance/records?channelId=${channelId}&pageSize=50`);
      if (response.data.code === 200) {
        setRecords(response.data.data.list);
      }
    } catch (error) {
      console.error('获取充值记录失败:', error);
    }
  };

  useEffect(() => {
    fetchChannelSettings();
    fetchAlerts();
    fetchStatistics();
    fetchRecords();
  }, [channelId, fetchChannelSettings, fetchAlerts, fetchStatistics, fetchRecords]);

  // 处理余额更新
  const handleBalanceUpdate = async (values: any) => {
    setLoading(true);
    try {
      const response = await apiClient.post('/balance/update', {
        channelId,
        amount: values.amount,
        operationType: values.operationType,
        description: values.description
      });

      if (response.data.code === 200) {
        message.success('余额更新成功');
        setBalanceModalVisible(false);
        form.resetFields();
        onBalanceUpdate();
        fetchStatistics();
        fetchRecords(); // 刷新充值记录
      } else {
        message.error(response.data.message || '余额更新失败');
      }
    } catch (error: any) {
      message.error(`余额更新失败: ${error.message || '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  // 处理设置更新
  const handleSettingsUpdate = async (values: any) => {
    setLoading(true);
    try {
      const response = await apiClient.put(`/channel/${channelId}`, {
        costPerMessage: values.costPerMessage,
        balanceAlertThreshold: values.balanceAlertThreshold,
        balanceAlertEnabled: values.balanceAlertEnabled,
        monthlyBudget: values.monthlyBudget
      });

      if (response.data.code === 200) {
        message.success('设置更新成功');
        setSettingsModalVisible(false);
        setChannelSettings(values);
        fetchChannelSettings();
      } else {
        message.error(response.data.message || '设置更新失败');
      }
    } catch (error: any) {
      message.error(`设置更新失败: ${error.message || '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  // 余额操作类型选项
  const operationOptions = [
    { value: 'deposit', label: '充值', color: '#52c41a' },
    { value: 'withdraw', label: '扣费', color: '#ff4d4f' },
    { value: 'reset', label: '重置', color: '#faad14' }
  ];

  // 充值记录表格列配置
  const recordColumns = [
    {
      title: '操作时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('zh-CN')
    },
    {
      title: '操作类型',
      dataIndex: 'operationType',
      key: 'operationType',
      width: 100,
      render: (type: string) => {
        const typeMap = {
          deposit: { text: '充值', color: 'success' },
          withdraw: { text: '扣费', color: 'error' },
          reset: { text: '重置', color: 'warning' }
        };
        const config = typeMap[type as keyof typeof typeMap] || { text: type, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '操作金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount: number) => (
        <div style={{ textAlign: 'left' }}>
          <span style={{
            fontFamily: 'monospace',
            textAlign: 'right',
            display: 'inline-block',
            minWidth: '120px',
            width: '120px',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{amount.toFixed(2)}
            </span>
          </span>
        </div>
      )
    },
    {
      title: '操作前余额',
      dataIndex: 'balanceBefore',
      key: 'balanceBefore',
      width: 120,
      render: (balance: number) => (
        <div style={{ textAlign: 'left' }}>
          <span style={{
            fontFamily: 'monospace',
            textAlign: 'right',
            display: 'inline-block',
            minWidth: '120px',
            width: '120px',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{balance.toFixed(2)}
            </span>
          </span>
        </div>
      )
    },
    {
      title: '操作后余额',
      dataIndex: 'balanceAfter',
      key: 'balanceAfter',
      width: 120,
      render: (balance: number) => (
        <div style={{ textAlign: 'left' }}>
          <span style={{
            fontFamily: 'monospace',
            textAlign: 'right',
            display: 'inline-block',
            minWidth: '120px',
            width: '120px',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{balance.toFixed(2)}
            </span>
          </span>
        </div>
      )
    },
    {
      title: '操作说明',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    }
  ];

  // 警报表格列配置
  const alertColumns = [
    {
      title: '通道名称',
      dataIndex: 'channelName',
      key: 'channelName',
      width: 150,
    },
    {
      title: '警报类型',
      dataIndex: 'alertType',
      key: 'alertType',
      width: 120,
      render: (type: string) => {
        const typeMap = {
          low_balance: { text: '余额不足', color: 'error' },
          budget_exceeded: { text: '超预算', color: 'warning' },
          usage_warning: { text: '使用警告', color: 'processing' }
        };
        const config = typeMap[type as keyof typeof typeMap] || { text: type, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '当前值',
      dataIndex: 'currentBalance',
      key: 'currentBalance',
      width: 120,
      render: (value: number) => (
        <div style={{ textAlign: 'left' }}>
          <span style={{
            fontFamily: 'monospace',
            textAlign: 'right',
            display: 'inline-block',
            minWidth: '120px',
            width: '120px',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{value.toFixed(2)}
            </span>
          </span>
        </div>
      )
    },
    {
      title: '阈值',
      dataIndex: 'thresholdValue',
      key: 'thresholdValue',
      width: 120,
      render: (value: number) => (
        <div style={{ textAlign: 'left' }}>
          <span style={{
            fontFamily: 'monospace',
            textAlign: 'right',
            display: 'inline-block',
            minWidth: '120px',
            width: '120px',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{value.toFixed(2)}
            </span>
          </span>
        </div>
      )
    },
    {
      title: '警报消息',
      dataIndex: 'alertMessage',
      key: 'alertMessage',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'isResolved',
      key: 'isResolved',
      width: 100,
      render: (resolved: boolean) => (
        <Tag color={resolved ? 'success' : 'error'}>
          {resolved ? '已解决' : '未解决'}
        </Tag>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createdTime',
      key: 'createdTime',
      width: 180,
      render: (time: string) => new Date(time).toLocaleString()
    }
  ];

  return (
    <div>
      {/* 余额管理卡片 */}
      <Card
        title={
          <span>
            <WalletOutlined /> 余额管理 - {channelName}
          </span>
        }
        extra={
          <Space>
            <Button
              type="primary"
              onClick={() => setSettingsModalVisible(true)}
              icon={<SettingOutlined />}
            >
              价格设置
            </Button>
            <Button
              type="primary"
              onClick={() => setBalanceModalVisible(true)}
              icon={<WalletOutlined />}
            >
              余额操作
            </Button>
            <Button
              onClick={() => setRecordsModalVisible(true)}
              icon={<WalletOutlined />}
            >
              充值记录
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={16}>
          <Col span={6}>
            <Statistic
              title="当前余额"
              value={currentBalance}
              precision={2}
              valueStyle={{
                color: currentBalance <= channelSettings.balanceAlertThreshold ? '#cf1322' : '#3f8600',
                fontFamily: 'monospace'
              }}
              prefix="¥"
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="单条成本"
              value={channelSettings.costPerMessage}
              precision={4}
              prefix="¥"
              suffix="元/条"
              valueStyle={{ fontFamily: 'monospace' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="报警阈值"
              value={channelSettings.balanceAlertThreshold}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#faad14', fontFamily: 'monospace' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="月度预算"
              value={channelSettings.monthlyBudget}
              precision={2}
              prefix="¥"
              valueStyle={{ fontFamily: 'monospace' }}
            />
          </Col>
        </Row>

        <Divider />

        <Row gutter={16}>
          <Col span={24}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Tag color={channelSettings.balanceAlertEnabled ? 'green' : 'red'}>
                  {channelSettings.balanceAlertEnabled ? '余额警报已启用' : '余额警报已禁用'}
                </Tag>
                {currentBalance <= channelSettings.balanceAlertThreshold && channelSettings.balanceAlertEnabled && (
                  <Tag color="red" icon={<AlertOutlined />}>
                    余额不足警报
                  </Tag>
                )}
              </div>
              <Button
                type="link"
                onClick={() => setAlertsModalVisible(true)}
                icon={<AlertOutlined />}
              >
                查看警报记录
              </Button>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 余额操作模态框 */}
      <Modal
        title="余额操作"
        open={balanceModalVisible}
        onCancel={() => setBalanceModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleBalanceUpdate}>
          <Form.Item
            name="operationType"
            label="操作类型"
            rules={[{ required: true, message: '请选择操作类型' }]}
          >
            <Select placeholder="请选择操作类型">
              {operationOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  <Tag color={option.color}>{option.label}</Tag>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="金额"
            rules={[{ required: true, message: '请输入金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入金额"
              precision={2}
              min={0}
              prefix="¥"
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="操作说明"
          >
            <Input.TextArea
              placeholder="请输入操作说明（可选）"
              rows={3}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                确认操作
              </Button>
              <Button onClick={() => setBalanceModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 价格设置模态框 */}
      <Modal
        title="价格与警报设置"
        open={settingsModalVisible}
        onCancel={() => setSettingsModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form form={settingsForm} layout="vertical" onFinish={handleSettingsUpdate}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="costPerMessage"
                label="单条消息成本"
                rules={[{ required: true, message: '请输入单条消息成本' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="0.0000"
                  precision={4}
                  min={0}
                  prefix="¥"
                  suffix="元/条"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="monthlyBudget"
                label="月度预算"
                rules={[{ required: true, message: '请输入月度预算' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="0.00"
                  precision={2}
                  min={0}
                  prefix="¥"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="balanceAlertThreshold"
                label="余额警报阈值"
                rules={[{ required: true, message: '请输入余额警报阈值' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="100.00"
                  precision={2}
                  min={0}
                  prefix="¥"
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

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存设置
              </Button>
              <Button onClick={() => setSettingsModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 警报记录模态框 */}
      <Modal
        title="余额警报记录"
        open={alertsModalVisible}
        onCancel={() => setAlertsModalVisible(false)}
        footer={null}
        width={1000}
      >
        <Table
          columns={alertColumns}
          dataSource={alerts}
          rowKey="alertId"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
          }}
          scroll={{ x: 800 }}
        />
      </Modal>

      {/* 充值记录模态框 */}
      <Modal
        title={`充值记录 - ${channelName}`}
        open={recordsModalVisible}
        onCancel={() => setRecordsModalVisible(false)}
        footer={null}
        width={1200}
      >
        <Table
          columns={recordColumns}
          dataSource={records}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
          }}
          scroll={{ x: 1000 }}
        />
      </Modal>
    </div>
  );
};

export default GenericBalanceManager;
