import React from 'react';
import { Table, Tag } from 'antd';
import type { SizeType } from 'antd/es/config-provider/SizeContext';
import { renderButtonGroup } from '../../utils/ButtonConfig';

interface CostRecord {
  id: string;
  channelId: string;
  channelName: string;
  vendor: string;
  operationType: 'deposit' | 'withdraw' | 'reset' | 'usage' | 'refund';
  amount: string | number;
  balanceBefore: string | number;
  balanceAfter: string | number;
  vendorBalanceBefore: string | number;
  vendorBalanceAfter: string | number;
  description: string;
  createdAt: string;
  operatorId?: string;
  operatorName?: string;
  messageId?: string;
}

interface CostRecordTableProps {
  dataSource: CostRecord[];
  loading?: boolean;
  showActions?: boolean;
  onRecordAction?: (record: CostRecord) => void;
  scroll?: { x?: number | string; y?: number | string };
  pagination?: any;
  size?: SizeType;
}

// 格式化数字为千分号格式
const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  });
};

const CostRecordTable: React.FC<CostRecordTableProps> = ({
  dataSource,
  loading = false,
  showActions = false,
  onRecordAction,
  scroll = { x: 1200 },
  pagination = false,
  size = 'middle' as SizeType
}) => {
  // 表格列定义
  const columns = [
    {
      title: '消息ID',
      dataIndex: 'messageId',
      key: 'messageId',
      width: 120,
      resizable: true,
      render: (messageId: string) => {
        try {
          return messageId || '-';
        } catch (error) {
          console.error('❌ 消息ID渲染错误:', error, messageId);
          return '-';
        }
      }
    },
    {
      title: '收支类型',
      dataIndex: 'operationType',
      key: 'operationType',
      width: 100,
      resizable: true,
      render: (type: string) => {
        try {
          const typeMap = {
            'deposit': { text: '充值', color: 'green' },
            'withdraw': { text: '扣费', color: 'red' },
            'usage': { text: '使用', color: 'blue' },
            'refund': { text: '退款', color: 'cyan' }
          };
          const config = typeMap[type as keyof typeof typeMap] || { text: type || '未知', color: 'default' };
          return <Tag color={config.color}>{config.text}</Tag>;
        } catch (error) {
          console.error('❌ 收支类型渲染错误:', error, type);
          return <Tag color="default">未知</Tag>;
        }
      }
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      resizable: true,
      ellipsis: true,
      render: (description: string) => description || '-'
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      resizable: true,
      align: 'right' as const,
      render: (amount: string | number, record: any) => {
        try {
          const numAmount = typeof amount === 'string' ? parseFloat(amount) || 0 : (amount || 0);
          const operationType = record.operationType;

          // 根据操作类型确定符号和颜色
          let prefix = '';
          let color = '#52c41a'; // 默认绿色

          switch (operationType) {
            case 'deposit':
            case 'refund':
              // 充值和退款显示为正值（绿色）
              prefix = '+';
              color = '#52c41a';
              break;
            case 'withdraw':
            case 'usage':
              // 扣费和使用显示为负值（红色）
              prefix = '-';
              color = '#ff4d4f';
              break;
            default:
              // 其他情况根据数值正负决定
              prefix = numAmount >= 0 ? '+' : '';
              color = numAmount >= 0 ? '#52c41a' : '#ff4d4f';
          }

          return (
            <div style={{ textAlign: 'left' }}>
              <span style={{
                color,
                fontFamily: 'monospace',
                textAlign: 'right',
                display: 'inline-block',
                minWidth: '120px',
                width: '120px',
                direction: 'rtl',
                unicodeBidi: 'bidi-override'
              }}>
                <span style={{ direction: 'ltr', unicodeBidi: 'embed' }}>
                  {prefix}¥{formatNumber(Math.abs(numAmount))}
                </span>
              </span>
            </div>
          );
        } catch (error) {
          console.error('❌ 金额渲染错误:', error, amount);
          return <span style={{ color: '#ff4d4f', textAlign: 'right', display: 'block' }}>¥0.000</span>;
        }
      }
    },
    {
      title: '余额',
      dataIndex: 'balanceAfter',
      key: 'balanceAfter',
      width: 150,
      resizable: true,
      align: 'right' as const,
      render: (balance: string | number) => {
        try {
          const numBalance = typeof balance === 'string' ? parseFloat(balance) || 0 : (balance || 0);
          return (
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
                  ¥{formatNumber(numBalance)}
                </span>
              </span>
            </div>
          );
        } catch (error) {
          console.error('❌ 余额渲染错误:', error, balance);
          return <span style={{ textAlign: 'right', display: 'block' }}>¥0.000</span>;
        }
      }
    },
    {
      title: '操作时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      resizable: true,
      render: (time: string) => {
        try {
          return time ? new Date(time).toLocaleString() : '-';
        } catch (error) {
          console.error('❌ 时间渲染错误:', error, time);
          return '-';
        }
      }
    }
  ];

  // 如果需要显示操作列，添加到列定义中
  if (showActions && onRecordAction) {
    columns.push({
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: any) => {
        const buttonConfig = {
          buttons: [{
            key: 'view',
            text: '查看',
            type: 'primary' as const,
            size: 'small' as const,
            onClick: () => onRecordAction(record),
          }]
        };
        return renderButtonGroup(buttonConfig, record);
      },
    } as any);
  }

  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      loading={loading}
      scroll={scroll}
      pagination={pagination}
      size={size}
      rowKey={(record) => record.id || Math.random().toString()}
    />
  );
};

export default CostRecordTable;
export type { CostRecord, CostRecordTableProps };
