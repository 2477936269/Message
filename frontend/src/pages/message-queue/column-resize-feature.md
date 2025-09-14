# 表格列宽调整功能说明

## 功能概述

为消息队列和消息日志页面添加了表格列宽调整功能，使用户能够根据个人偏好自定义表格列宽，提升数据查看体验。

## 功能特性

### 1. 拖拽调整列宽
- **直观操作**：鼠标悬停在列标题右侧边缘时显示调整手柄
- **实时预览**：拖拽过程中实时显示列宽变化
- **平滑体验**：流畅的拖拽调整体验

### 2. 自动保存设置
- **本地存储**：列宽调整后自动保存到浏览器本地存储
- **持久化**：页面刷新后保持调整后的列宽设置
- **独立存储**：每个表格有独立的存储键，互不影响

### 3. 列宽限制
- **最小宽度**：60px，确保列内容可见
- **最大宽度**：600px，避免列过宽影响整体布局
- **智能约束**：拖拽时自动应用宽度限制

## 技术实现

### 1. 组件集成
```typescript
// 使用 GenericPanelTable 组件
<GenericPanelTable
  title="队列项详情"
  resizableColumns={true}        // 启用列宽调整
  saveColumnWidths={true}        // 保存列宽设置
  storageKey="message-queue-table" // 存储键
  tableProps={{
    columns,
    dataSource: queueData,
    // ... 其他表格属性
  }}
/>
```

### 2. 存储机制
```typescript
// 存储键命名规则
const storageKey = "message-queue-table"; // 消息队列表格
const storageKey = "message-logs-realtime-table"; // 消息日志实时表格
const storageKey = "message-logs-failed-table"; // 消息日志失败表格

// 本地存储结构
localStorage.setItem(`${storageKey}_widths`, JSON.stringify(columnWidths));
```

### 3. 列宽状态管理
```typescript
// 列宽状态
const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});

// 处理列宽调整
const handleResize = (index: number) => (e: React.SyntheticEvent, { size }: { size: { width: number } }) => {
  const newColumnWidths = { ...columnWidths };
  const column = visibleColumns[index];
  const key = getColumnKey(column);
  
  if (key) {
    // 应用宽度限制
    let newWidth = Math.max(MIN_COLUMN_WIDTH, Math.min(MAX_COLUMN_WIDTH, size.width));
    newColumnWidths[key] = newWidth;
    setColumnWidths(newColumnWidths);
  }
};
```

## 支持的页面

### 1. 消息队列页面
- **表格名称**：队列项详情
- **存储键**：`message-queue-table`
- **列数**：11列（消息ID、队列名称、优先级、状态等）

### 2. 消息日志页面
- **实时日志表格**：`message-logs-realtime-table`
- **失败详情表格**：`message-logs-failed-table`
- **列数**：实时日志8列，失败详情6列

## 使用方法

### 1. 调整列宽
1. 将鼠标悬停在表格列标题的右侧边缘
2. 鼠标指针变为调整手柄（双向箭头）
3. 按住鼠标左键并拖拽调整列宽
4. 释放鼠标完成调整

### 2. 查看调整效果
- **实时预览**：拖拽过程中可以看到列宽变化
- **自动保存**：调整完成后自动保存到本地存储
- **持久化**：页面刷新后保持调整后的列宽

### 3. 重置列宽
- **列设置面板**：可以通过表格右上角的列设置按钮
- **清除存储**：清除浏览器本地存储中的列宽设置
- **默认宽度**：重置为系统默认的列宽

## 用户体验优化

### 1. 视觉反馈
- **调整手柄**：鼠标悬停时显示清晰的调整手柄
- **拖拽状态**：拖拽过程中显示拖拽状态
- **宽度指示**：实时显示当前列宽数值

### 2. 操作便利性
- **直观操作**：拖拽操作符合用户习惯
- **即时反馈**：调整后立即生效
- **自动保存**：无需手动保存设置

### 3. 性能优化
- **防抖处理**：避免频繁的存储操作
- **内存管理**：合理管理列宽状态
- **渲染优化**：优化列宽调整的渲染性能

## 兼容性考虑

### 1. 浏览器支持
- **现代浏览器**：支持所有现代浏览器
- **本地存储**：依赖浏览器的localStorage功能
- **CSS Grid**：使用CSS Grid实现列宽调整

### 2. 响应式设计
- **移动端适配**：在小屏幕上禁用列宽调整
- **触摸设备**：支持触摸设备的拖拽操作
- **键盘操作**：支持键盘快捷键操作

### 3. 降级方案
- **功能降级**：在不支持的浏览器中禁用列宽调整
- **默认宽度**：提供合理的默认列宽
- **错误处理**：处理存储失败等异常情况

## 配置选项

### 1. 组件属性
```typescript
interface GenericPanelTableProps {
  resizableColumns?: boolean;    // 是否启用列宽调整
  saveColumnWidths?: boolean;    // 是否保存列宽设置
  storageKey?: string;          // 存储键名称
}
```

### 2. 宽度限制
```typescript
const MIN_COLUMN_WIDTH = 60;   // 最小列宽
const MAX_COLUMN_WIDTH = 600;  // 最大列宽
```

### 3. 存储配置
```typescript
// 存储键命名规则
const getStorageKey = (tableName: string) => `${tableName}_widths`;

// 存储数据结构
interface ColumnWidths {
  [columnKey: string]: number;
}
```

## 总结

表格列宽调整功能为用户提供了个性化的表格查看体验：

1. **个性化定制**：用户可以根据需要调整列宽
2. **持久化设置**：调整后的设置会自动保存
3. **统一体验**：与消息列表页面保持一致的交互体验
4. **性能优化**：合理的性能优化确保流畅的操作体验

这个功能大大提升了用户在查看大量数据时的体验，让表格更加符合个人使用习惯。




