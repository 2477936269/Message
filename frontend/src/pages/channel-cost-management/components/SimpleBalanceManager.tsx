import { message } from '../../../utils/message';
import React, { useState, useEffect } from 'react';
import { Modal, Form, InputNumber, Button, Space, Select, Input } from 'antd';
import VendorBalanceService, { VendorBalance } from '../../../service/vendorBalanceService';

const { Option } = Select;

interface SimpleBalanceManagerProps {
  visible: boolean;
  vendor: VendorBalance;
  onCancel: () => void;
  onSuccess: () => void;
}

const SimpleBalanceManager: React.FC<SimpleBalanceManagerProps> = ({
  visible,
  vendor,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentBalance, setCurrentBalance] = useState<number>(0);

  // 当vendor变化时更新当前余额
  useEffect(() => {
    if (vendor?.currentBalance !== undefined) {
      setCurrentBalance(vendor.currentBalance);
    }
  }, [vendor]);

  // 处理余额操作
  const handleBalanceOperation = async () => {
    if (!vendor?.id) return;

    try {
      const values = await form.validateFields();
      setLoading(true);

      // 使用通用余额操作API，支持所有操作类型
      const response = await VendorBalanceService.balanceOperation(
        vendor.channelId, // 使用通道ID
        values.operationType,
        values.amount,
        values.description,
        vendor.vendorBalanceId // 使用正确的供应商余额记录ID
      );

      if (response) {
        // 立即更新显示的余额
        setCurrentBalance(response.currentBalance);
        message.success('余额操作成功');
        // 延迟一下再调用成功回调，确保后端数据已更新
        setTimeout(() => {
          onSuccess();
        }, 500);
        form.resetFields();
      }
    } catch (error: any) {
      console.error('余额操作失败:', error);
      message.error(`余额操作失败: ${error.message || '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={`余额操作 - ${vendor?.vendorName || ''}`}
      open={visible}
      onCancel={onCancel}
      width={500}
      footer={null}
      destroyOnHidden
    >
      <div style={{ padding: '16px 0' }}>
        <div style={{
          padding: '16px',
          background: '#f5f5f5',
          borderRadius: '6px',
          marginBottom: '16px',
          border: '1px solid #d9d9d9'
        }}>
          <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>当前余额</div>
          <div style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#1890ff',
            fontFamily: 'monospace',
            textAlign: 'right',
            direction: 'rtl',
            unicodeBidi: 'bidi-override'
          }}>
            <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
              ¥{currentBalance?.toFixed(4) || '0.0000'}
            </span>
          </div>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleBalanceOperation}
        >
          <Form.Item
            name="operationType"
            label="操作类型"
            rules={[{ required: true, message: '请选择操作类型' }]}
          >
            <Select placeholder="请选择操作类型">
              <Option value="deposit">充值</Option>
              <Option value="withdraw">扣费</Option>
              <Option value="usage">使用</Option>
              <Option value="refund">退款</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="金额"
            rules={[
              { required: true, message: '请输入金额' },
              { type: 'number', min: 0.01, message: '金额必须大于0' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入金额"
              precision={2}
              min={0.01}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="操作说明"
          >
            <Input
              placeholder="请输入操作说明（可选）"
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                执行操作
              </Button>
              <Button onClick={onCancel}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
};

export default SimpleBalanceManager;
