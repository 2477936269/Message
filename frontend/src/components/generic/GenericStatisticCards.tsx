import React from 'react';
import { Row, Col, Statistic, Card } from 'antd';
import { StatisticProps } from 'antd/es/statistic';
import { fixFloatPrecision } from '../../utils/numberUtils';

// 统计卡片配置接口
export interface StatisticCardConfig {
  key: string; // 唯一标识
  title: string; // 标题
  value: number | string; // 数值
  prefix?: React.ReactNode; // 前缀图标
  suffix?: string; // 后缀单位
  valueStyle?: React.CSSProperties; // 数值样式
  precision?: number; // 小数位数
  formatter?: (value: number | string, config?: any) => React.ReactNode; // 自定义格式化函数
  cardProps?: React.ComponentProps<typeof Card>; // 卡片属性
  statisticProps?: Partial<StatisticProps>; // 统计组件属性
}

// 组件属性接口
export interface GenericStatisticCardsProps {
  data: StatisticCardConfig[]; // 统计数据
  columns?: number; // 每行显示的列数，默认为4
  gutter?: [number, number]; // 卡片间距，默认为[16, 16]
  cardStyle?: React.CSSProperties; // 卡片样式
  showCards?: boolean; // 是否显示卡片包装，默认为true
  className?: string; // 自定义类名
  style?: React.CSSProperties; // 自定义样式
  bottomMargin?: number; // 下边距，默认为16
}

/**
 * 通用统计卡片组件
 * 根据传入的数据动态渲染不同数量的统计卡片
 */
const GenericStatisticCards: React.FC<GenericStatisticCardsProps> = ({
  data = [],
  columns = 4,
  gutter = [16, 16],
  cardStyle = {},
  showCards = true,
  className = '',
  style = {},
  bottomMargin = 16,
}) => {
  // 计算每个卡片占用的列数
  const getColSpan = () => {
    return 24 / columns;
  };

  // 渲染单个统计卡片
  const renderStatisticCard = (item: StatisticCardConfig) => {
    // 统一缩小字号：标题更小、数值略小；允许调用方通过 valueStyle 覆盖
    const mergedValueStyle: React.CSSProperties = {
      fontSize: 22,
      ...(item.valueStyle || {}),
    };
    // 处理数值格式化
    const formatValue = (value: number | string): number | string => {
      if (typeof value === 'number') {
        // 如果是金额相关的字段，使用2位小数精度
        if (item.suffix === '元' || item.title.includes('费用') || item.title.includes('成本')) {
          return fixFloatPrecision(value, 2);
        }
        // 如果是百分比，使用1位小数精度
        if (item.suffix === '%' || item.title.includes('率')) {
          return fixFloatPrecision(value, 1);
        }
        // 其他数值，使用整数
        return Math.round(value);
      }
      return value;
    };

    const statisticContent = (
      <Statistic
        title={<span style={{ fontSize: 12 }}>{item.title}</span>}
        value={formatValue(item.value)}
        prefix={item.prefix}
        suffix={item.suffix}
        valueStyle={mergedValueStyle}
        precision={item.precision}
        formatter={item.formatter}
        {...item.statisticProps}
      />
    );

    // 如果显示卡片包装，则用Card包装
    if (showCards) {
      return (
        <Card style={{ ...cardStyle }} {...item.cardProps}>
          {statisticContent}
        </Card>
      );
    }

    // 否则直接返回统计内容
    return statisticContent;
  };

  // 如果没有数据，返回空
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <Row
      gutter={gutter}
      className={className}
      style={{
        marginBottom: bottomMargin,
        ...style,
      }}
    >
      {data.map((item) => (
        <Col key={item.key} span={getColSpan()}>
          {renderStatisticCard(item)}
        </Col>
      ))}
    </Row>
  );
};

export default GenericStatisticCards;
