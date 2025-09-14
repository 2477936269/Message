import React, { useState, useEffect } from 'react';
import { Modal, Card, Row, Col, Statistic, Table, DatePicker, Select, Button, Space } from 'antd';
import { BarChartOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface TemplateStatsProps {
  visible: boolean;
  template?: any;
  onCancel: () => void;
}

interface StatsData {
  date: string;
  sendCount: number;
  successCount: number;
  failCount: number;
  successRate: number;
}

const TemplateStats: React.FC<TemplateStatsProps> = ({
  visible,
  template,
  onCancel,
}) => {
  const [loading, setLoading] = useState(false);
  const [statsData, setStatsData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<any>(null);
  const [channelType, setChannelType] = useState<string>('all');

  if (!template) return null;

  // 加载统计数据
  const loadStats = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        templateId: template.id,
        channelType,
        ...(dateRange && {
          startDate: dateRange[0].format('YYYY-MM-DD'),
          endDate: dateRange[1].format('YYYY-MM-DD'),
        }),
      });

      const response = await fetch(`/api/templates/stats?${params}`);
      const result = await response.json();

      if (result.code === 200) {
        setStatsData(result.data);
      }
    } catch (error) {
      console.error('加载统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      loadStats();
    }
  }, [visible, dateRange, channelType, loadStats]);

  // 表格列定义
  const columns: ColumnsType<StatsData> = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '发送数量',
      dataIndex: 'sendCount',
      key: 'sendCount',
      width: 100,
      render: (value: number) => <Statistic value={value} />,
    },
    {
      title: '成功数量',
      dataIndex: 'successCount',
      key: 'successCount',
      width: 100,
      render: (value: number) => <Statistic value={value} valueStyle={{ color: '#3f8600' }} />,
    },
    {
      title: '失败数量',
      dataIndex: 'failCount',
      key: 'failCount',
      width: 100,
      render: (value: number) => <Statistic value={value} valueStyle={{ color: '#cf1322' }} />,
    },
    {
      title: '成功率',
      dataIndex: 'successRate',
      key: 'successRate',
      width: 100,
      render: (value: number) => (
        <Statistic
          value={value}
          suffix="%"
          valueStyle={{ color: value >= 90 ? '#3f8600' : value >= 70 ? '#faad14' : '#cf1322' }}
        />
      ),
    },
  ];

  return (
    <Modal
      title="模板统计"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={1000}
    >
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 筛选条件 */}
          <div>
            <Space>
              <span>时间范围：</span>
              <RangePicker
                value={dateRange}
                onChange={setDateRange}
                placeholder={['开始日期', '结束日期']}
              />
              <span>通道类型：</span>
              <Select
                value={channelType}
                onChange={setChannelType}
                style={{ width: 120 }}
              >
                <Option value="all">全部通道</Option>
                {template.contents?.map((content: any, index: number) => (
                  <Option key={index} value={content.channelType}>
                    {content.channelType}
                  </Option>
                ))}
              </Select>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadStats}
                loading={loading}
              >
                刷新
              </Button>
            </Space>
          </div>

          {/* 统计概览 */}
          {statsData && (
            <div>
              <Row gutter={16}>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="总发送量"
                      value={statsData.totalSendCount || 0}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="成功发送"
                      value={statsData.totalSuccessCount || 0}
                      valueStyle={{ color: '#3f8600' }}
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="失败发送"
                      value={statsData.totalFailCount || 0}
                      valueStyle={{ color: '#cf1322' }}
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="平均成功率"
                      value={statsData.avgSuccessRate || 0}
                      suffix="%"
                      valueStyle={{
                        color: (statsData.avgSuccessRate || 0) >= 90 ? '#3f8600' :
                               (statsData.avgSuccessRate || 0) >= 70 ? '#faad14' : '#cf1322'
                      }}
                    />
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {/* 详细数据表格 */}
          {statsData && statsData.dailyStats && (
            <div>
              <h4>每日统计</h4>
              <Table
                columns={columns}
                dataSource={statsData.dailyStats}
                rowKey="date"
                pagination={false}
                size="small"
                loading={loading}
              />
            </div>
          )}
        </Space>
      </Card>
    </Modal>
  );
};

export default TemplateStats;

