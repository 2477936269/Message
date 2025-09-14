import React, { useState } from 'react';
import { Card, Button, Space, Tag, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import GenericModalForm from '../../../components/generic/GenericModalForm';
import { formItems } from '../config';

const { Title, Text } = Typography;

const CustomTimeTest: React.FC = () => {
  const [formVisible, setFormVisible] = useState(false);
  const [testData, setTestData] = useState<any>(null);

  const handleSubmit = async (values: any): Promise<boolean> => {
    console.log('表单提交值:', values);
    setTestData(values);
    setFormVisible(false);
    return true;
  };

  const handleCancel = () => {
    setFormVisible(false);
  };

  return (
    <div style={{ padding: '20px' }}>
      <Card title="自定义时间功能测试">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>功能说明</Title>
            <Text>
              在消息列表的新建功能中，我们添加了自定义时间选项：
            </Text>
            <ul>
              <li><Text strong>立即发送</Text> - 消息创建后立即发送</li>
              <li><Text strong>定时发送</Text> - 在指定时间发送消息</li>
              <li><Text strong>自定义时间</Text> - 在指定的时间范围内发送消息</li>
            </ul>
          </div>

          <div>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setFormVisible(true)}
            >
              测试新建消息
            </Button>
          </div>

          {testData && (
            <div>
              <Title level={4}>测试结果</Title>
              <Card size="small">
                <p><strong>发送方式:</strong> 
                  <Tag color={
                    testData.sendType === 'immediate' ? 'green' : 
                    testData.sendType === 'scheduled' ? 'blue' : 'orange'
                  }>
                    {testData.sendType === 'immediate' ? '立即发送' :
                     testData.sendType === 'scheduled' ? '定时发送' : '自定义时间'}
                  </Tag>
                </p>
                
                {testData.sendType === 'scheduled' && testData.sendTime && (
                  <p><strong>发送时间:</strong> {testData.sendTime.format?.('YYYY-MM-DD HH:mm:ss') || testData.sendTime}</p>
                )}
                
                {testData.sendType === 'custom' && testData.customTimeRange && (
                  <div>
                    <p><strong>时间范围:</strong></p>
                    <p>开始: {testData.customTimeRange[0]?.format?.('YYYY-MM-DD HH:mm:ss') || testData.customTimeRange[0]}</p>
                    <p>结束: {testData.customTimeRange[1]?.format?.('YYYY-MM-DD HH:mm:ss') || testData.customTimeRange[1]}</p>
                  </div>
                )}
                
                <p><strong>消息标题:</strong> {testData.title}</p>
                <p><strong>消息类型:</strong> {testData.messageType}</p>
                <p><strong>优先级:</strong> {testData.priority}</p>
                <p><strong>目标受众:</strong> {testData.targetAudience?.join(', ')}</p>
              </Card>
            </div>
          )}
        </Space>
      </Card>

      <GenericModalForm
        title="新建消息（自定义时间测试）"
        visible={formVisible}
        width={800}
        formItems={formItems}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        okText="创建"
        cancelText="取消"
        layout="horizontal"
      />
    </div>
  );
};

export default CustomTimeTest;
