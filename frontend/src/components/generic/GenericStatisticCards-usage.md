# GenericStatisticCards 组件使用指南

## 组件概述

`GenericStatisticCards` 是一个通用的统计卡片组件，用于在页面中展示各种统计数据。它提供了灵活的配置选项，支持自定义样式、布局和交互。

## 基本用法

### 1. 导入组件

```typescript
import GenericStatisticCards from '../../components/generic/GenericStatisticCards';
```

### 2. 基本使用

```typescript
<GenericStatisticCards
  data={[
    {
      key: 'totalUsers',
      title: '总用户数',
      value: 1250,
      prefix: <UserOutlined />,
      valueStyle: { color: '#1890ff' }
    },
    {
      key: 'activeUsers',
      title: '活跃用户',
      value: 890,
      prefix: <UserOutlined />,
      valueStyle: { color: '#52c41a' }
    }
  ]}
  columns={4}
  gutter={[16, 16]}
  bottomMargin={16}
/>
```

## 配置选项

### StatisticCardConfig 接口

```typescript
interface StatisticCardConfig {
  key: string;                    // 唯一标识
  title: string;                  // 标题
  value: number | string;         // 数值
  prefix?: React.ReactNode;       // 前缀图标
  suffix?: string;                // 后缀单位
  valueStyle?: React.CSSProperties; // 数值样式
  precision?: number;             // 小数位数
  formatter?: (value: number | string, config?: any) => React.ReactNode; // 自定义格式化函数
  cardProps?: React.ComponentProps<typeof Card>; // 卡片属性
  statisticProps?: Partial<StatisticProps>; // 统计组件属性
}
```

### GenericStatisticCardsProps 接口

```typescript
interface GenericStatisticCardsProps {
  data: StatisticCardConfig[];    // 统计数据
  columns?: number;               // 每行显示的列数，默认为4
  gutter?: [number, number];      // 卡片间距，默认为[16, 16]
  cardStyle?: React.CSSProperties; // 卡片样式
  showCards?: boolean;            // 是否显示卡片包装，默认为true
  className?: string;             // 自定义类名
  style?: React.CSSProperties;    // 自定义样式
  bottomMargin?: number;          // 下边距，默认为16
}
```

## 使用示例

### 1. 消息队列页面统计

```typescript
<GenericStatisticCards
  data={[
    {
      key: 'totalItems',
      title: '队列总项数',
      value: queueStats.totalItems,
      prefix: <InfoCircleOutlined />,
      valueStyle: { color: '#1890ff' }
    },
    {
      key: 'waitingItems',
      title: '等待处理',
      value: queueStats.waitingItems,
      prefix: <ClockCircleOutlined />,
      valueStyle: { color: '#faad14' }
    },
    {
      key: 'processingItems',
      title: '处理中',
      value: queueStats.processingItems,
      prefix: <PlayCircleOutlined />,
      valueStyle: { color: '#52c41a' }
    },
    {
      key: 'errorRate',
      title: '错误率',
      value: queueStats.errorRate,
      suffix: '%',
      prefix: <WarningOutlined />,
      valueStyle: { color: '#f5222d' }
    }
  ]}
  columns={4}
  gutter={[16, 16]}
  bottomMargin={16}
/>
```

### 2. 消息日志页面统计

```typescript
<GenericStatisticCards
  data={[
    {
      key: 'totalSent',
      title: '今日发送总数',
      value: logData.totalSent,
      prefix: <CheckCircleOutlined />,
      valueStyle: { color: '#52c41a' }
    },
    {
      key: 'successRate',
      title: '成功率',
      value: logData.successRate,
      suffix: '%',
      prefix: <CheckCircleOutlined />,
      valueStyle: { color: '#1890ff' }
    },
    {
      key: 'avgResponseTime',
      title: '平均响应时间',
      value: logData.avgResponseTime,
      suffix: 'ms',
      prefix: <ClockCircleOutlined />,
      valueStyle: { color: '#faad14' }
    },
    {
      key: 'totalCost',
      title: '今日成本',
      value: logData.totalCost,
      suffix: '元',
      prefix: <DollarOutlined />,
      precision: 2,
      valueStyle: { color: '#f5222d' }
    }
  ]}
  columns={4}
  gutter={[16, 16]}
  bottomMargin={16}
/>
```

### 3. 仪表板页面统计

```typescript
<GenericStatisticCards
  data={[
    {
      key: 'totalUsers',
      title: '总用户数',
      value: stats?.totalUsers || 0,
      prefix: <UserOutlined />,
      valueStyle: { color: '#1890ff' }
    },
    {
      key: 'activeUsers',
      title: '活跃用户',
      value: stats?.activeUsers || 0,
      prefix: <UserOutlined />,
      valueStyle: { color: '#52c41a' }
    },
    {
      key: 'totalRoles',
      title: '角色数量',
      value: stats?.totalRoles || 0,
      prefix: <KeyOutlined />,
      valueStyle: { color: '#722ed1' }
    },
    {
      key: 'totalGroups',
      title: '用户组数量',
      value: stats?.totalGroups || 0,
      prefix: <ApartmentOutlined />,
      valueStyle: { color: '#fa8c16' }
    }
  ]}
  columns={4}
  gutter={[16, 16]}
  bottomMargin={16}
/>
```

### 4. 测试中心页面统计

```typescript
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
```

### 5. 统计页面统计

```typescript
<GenericStatisticCards
  data={[
    {
      key: 'totalMessages',
      title: '总消息数',
      value: statData.totalMessages,
      prefix: <MessageOutlined />,
      valueStyle: { color: '#1890ff' }
    },
    {
      key: 'todayMessages',
      title: '今日消息数',
      value: statData.todayMessages,
      prefix: <MessageOutlined />,
      valueStyle: { color: '#52c41a' }
    },
    {
      key: 'successRate',
      title: '成功率',
      value: statData.successRate,
      suffix: '%',
      prefix: <CheckCircleOutlined />,
      valueStyle: { color: '#52c41a' }
    },
    {
      key: 'pendingCount',
      title: '待发送',
      value: statData.pendingCount,
      prefix: <ClockCircleOutlined />,
      valueStyle: { color: '#faad14' }
    }
  ]}
  columns={4}
  gutter={[16, 16]}
  bottomMargin={24}
/>
```

## 高级功能

### 1. 自定义格式化

```typescript
{
  key: 'customValue',
  title: '自定义数值',
  value: 1234.5678,
  precision: 2,
  formatter: (value) => {
    return <span style={{ color: 'red' }}>{value}</span>;
  }
}
```

### 2. 自定义卡片样式

```typescript
<GenericStatisticCards
  data={[...]}
  cardStyle={{
    backgroundColor: '#f0f8ff',
    border: '1px solid #1890ff'
  }}
  showCards={true}
/>
```

### 3. 响应式布局

```typescript
<GenericStatisticCards
  data={[...]}
  columns={2}  // 在小屏幕上显示2列
  gutter={[8, 8]}  // 减小间距
/>
```

### 4. 不显示卡片包装

```typescript
<GenericStatisticCards
  data={[...]}
  showCards={false}  // 直接显示统计内容，不包装在Card中
/>
```

## 样式定制

### 1. 数值样式

```typescript
{
  key: 'customStyle',
  title: '自定义样式',
  value: 100,
  valueStyle: {
    color: '#1890ff',
    fontSize: '24px',
    fontWeight: 'bold'
  }
}
```

### 2. 卡片样式

```typescript
{
  key: 'customCard',
  title: '自定义卡片',
  value: 100,
  cardProps: {
    style: {
      backgroundColor: '#f6ffed',
      border: '1px solid #b7eb8f'
    },
    size: 'small'
  }
}
```

## 最佳实践

### 1. 数据准备

```typescript
// 将统计数据转换为组件需要的格式
const statisticData = [
  {
    key: 'metric1',
    title: '指标1',
    value: data.metric1,
    prefix: <Icon1 />,
    valueStyle: { color: '#1890ff' }
  },
  // ... 更多指标
];
```

### 2. 响应式设计

```typescript
// 根据屏幕大小调整列数
const getColumns = () => {
  if (window.innerWidth < 768) return 2;
  if (window.innerWidth < 1200) return 3;
  return 4;
};

<GenericStatisticCards
  data={statisticData}
  columns={getColumns()}
/>
```

### 3. 错误处理

```typescript
<GenericStatisticCards
  data={statisticData}
  // 确保数据存在
  data={statisticData || []}
/>
```

## 注意事项

1. **唯一标识**：每个统计卡片的 `key` 必须是唯一的
2. **数据类型**：`value` 支持 `number` 和 `string` 类型
3. **图标导入**：确保正确导入所需的图标组件
4. **样式覆盖**：`valueStyle` 会覆盖组件的默认样式
5. **性能优化**：大量数据时考虑使用 `React.memo` 优化渲染

## 总结

`GenericStatisticCards` 组件提供了统一的统计卡片展示方案，具有以下优势：

- **统一性**：所有页面的统计卡片使用相同的组件，保持界面一致性
- **灵活性**：支持自定义样式、布局和交互
- **可维护性**：集中管理统计卡片的逻辑和样式
- **可扩展性**：易于添加新的功能和配置选项

通过使用这个组件，可以大大简化统计数据的展示代码，提高开发效率和代码质量。




