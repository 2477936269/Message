# 按钮配置系统使用说明

## 概述

按钮配置系统提供了统一的按钮管理和渲染机制，解决了编辑和配置按钮功能重复的问题，提供了标准化的操作按钮配置。

## 功能特性

### ✅ 解决的问题
- **功能重复**: 统一了编辑和配置按钮的功能边界
- **命名不一致**: 标准化了按钮命名规范
- **操作粒度不清晰**: 明确了不同操作按钮的用途

### 🎯 设计原则
- **编辑 (Edit)**: 修改记录的基本信息
- **配置 (Configure)**: 修改系统参数和高级设置
- **设置 (Settings)**: 系统级配置

## 使用方法

### 1. 导入按钮配置系统

```typescript
import { renderButtonGroup, ButtonGroups, StandardButtons } from '../../utils/ButtonConfig';
```

### 2. 使用预定义的按钮组

#### 模板管理
```typescript
const buttonConfig = ButtonGroups.templateManagement({
  preview: () => handlePreview(record),
  edit: () => handleEdit(record),
  copy: () => handleCopy(record),
  test: () => handleTest(record),
  delete: () => handleDelete(record),
});

return renderButtonGroup(buttonConfig, record);
```

#### 通道管理
```typescript
const buttonConfig = ButtonGroups.channelManagement({
  configure: () => handleConfigure(record), // 统一使用配置按钮
  test: () => handleTest(record),
  delete: () => handleDelete(record),
});

return renderButtonGroup(buttonConfig, record);
```

#### 规则管理
```typescript
const buttonConfig = ButtonGroups.ruleManagement({
  edit: () => handleEdit(record),
  copy: () => handleCopy(record),
  delete: () => handleDelete(record),
});

return renderButtonGroup(buttonConfig, record);
```

#### 消息管理
```typescript
const buttonConfig = ButtonGroups.messageManagement({
  view: () => handleView(record),
  edit: () => handleEdit(record),
  delete: () => handleDelete(record),
});

return renderButtonGroup(buttonConfig, record);
```

#### 队列管理
```typescript
const buttonConfig = ButtonGroups.queueManagement({
  configure: () => handleConfigure(record),
  start: () => handleStart(record),
  pause: () => handlePause(record),
  stop: () => handleStop(record),
});

return renderButtonGroup(buttonConfig, record);
```

### 3. 使用标准按钮

```typescript
const editButton = StandardButtons.edit(() => handleEdit(record));
const configureButton = StandardButtons.configure(() => handleConfigure(record));
const deleteButton = StandardButtons.delete(() => handleDelete(record));
```

## 按钮类型说明

### 基础操作
- **编辑 (Edit)**: 修改基本信息，如名称、描述等
- **配置 (Configure)**: 修改系统参数，如API配置、队列参数等
- **设置 (Settings)**: 高级设置，如权限、系统偏好等

### 查看操作
- **查看 (View)**: 查看详细信息
- **预览 (Preview)**: 预览效果

### 复制操作
- **复制 (Copy)**: 复制记录

### 测试操作
- **测试 (Test)**: 测试功能

### 删除操作
- **删除 (Delete)**: 删除记录

### 状态操作
- **启动 (Start)**: 启动服务
- **暂停 (Pause)**: 暂停服务
- **停止 (Stop)**: 停止服务

### 导入导出
- **导入 (Import)**: 导入数据
- **导出 (Export)**: 导出数据

### 其他操作
- **刷新 (Refresh)**: 刷新数据
- **新建 (Add)**: 新建记录

## 配置选项

### ButtonGroupConfig
```typescript
interface ButtonGroupConfig {
  buttons: ButtonConfig[];
  maxVisible?: number; // 最大可见按钮数，超出显示更多菜单
  showTooltip?: boolean; // 是否显示工具提示
}
```

### ButtonConfig
```typescript
interface ButtonConfig {
  key: string;
  text: string;
  icon?: React.ReactNode;
  type?: ButtonType;
  size?: ButtonSize;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  ghost?: boolean;
  onClick: (record?: any) => void;
  tooltip?: string;
  permission?: string; // 权限控制
}
```

## 最佳实践

### 1. 按钮命名规范
- **编辑**: 用于修改基本信息
- **配置**: 用于修改系统参数
- **设置**: 用于高级设置

### 2. 按钮顺序
- 查看类操作 → 编辑类操作 → 复制类操作 → 测试类操作 → 删除类操作

### 3. 权限控制
```typescript
const buttonConfig = ButtonGroups.templateManagement({
  edit: () => handleEdit(record),
  delete: () => handleDelete(record),
});

// 根据权限过滤按钮
const filteredButtons = buttonConfig.buttons.filter(button => 
  hasPermission(button.permission)
);
```

### 4. 响应式设计
```typescript
const buttonConfig = ButtonGroups.templateManagement({
  preview: () => handlePreview(record),
  edit: () => handleEdit(record),
  copy: () => handleCopy(record),
  test: () => handleTest(record),
  delete: () => handleDelete(record),
});

// 在小屏幕上只显示最重要的按钮
const maxVisible = window.innerWidth < 768 ? 3 : 5;
return renderButtonGroup({ ...buttonConfig, maxVisible }, record);
```

## 迁移指南

### 从旧按钮配置迁移

#### 旧配置
```typescript
<Button onClick={() => handleEdit(record)}>编辑</Button>
<Button onClick={() => handleConfigure(record)}>配置</Button>
```

#### 新配置
```typescript
const buttonConfig = ButtonGroups.channelManagement({
  configure: () => handleConfigure(record), // 统一使用配置按钮
  delete: () => handleDelete(record),
});

return renderButtonGroup(buttonConfig, record);
```

## 注意事项

1. **功能边界**: 明确区分编辑和配置的功能边界
2. **用户体验**: 提供清晰的工具提示说明按钮功能
3. **权限控制**: 根据用户权限显示/隐藏按钮
4. **响应式**: 在小屏幕上合理控制按钮数量
5. **一致性**: 保持整个系统的按钮风格一致

## 更新日志

### v1.0.0
- 创建统一的按钮配置系统
- 解决编辑和配置按钮功能重复问题
- 提供标准化的按钮组配置
- 支持权限控制和响应式设计





