# 警告工具函数使用指南

## 概述

`warning.ts` 提供了一套完整的开发环境警告工具函数，用于在开发过程中提供调试信息和警告提示。这些函数只在开发环境中生效，生产环境会自动禁用。

## 主要功能

### 1. 基础警告函数

#### `warning(valid: boolean, message: string)`
- **功能**: 显示基础警告信息
- **参数**: 
  - `valid`: 验证条件，当为 `false` 时显示警告
  - `message`: 警告消息内容
- **使用场景**: 通用验证和警告

```typescript
import { warning } from './warning';

// 验证配置对象
warning(!config, '配置对象不能为空');
warning(!config.name, '配置名称不能为空');
```

#### `error(valid: boolean, message: string)`
- **功能**: 显示错误信息
- **参数**: 同 `warning` 函数
- **使用场景**: 严重错误情况

```typescript
import { error } from './warning';

// 验证API响应
error(!!response, 'API响应不能为空');
error(!!response.success, 'API调用失败');
```

#### `info(valid: boolean, message: string)`
- **功能**: 显示信息提示
- **参数**: 同 `warning` 函数
- **使用场景**: 一般信息记录

```typescript
import { info } from './warning';

// 记录用户操作
info(false, '用户执行了操作: 保存配置');
```

### 2. 调试函数

#### `debug(message: string, data?: any)`
- **功能**: 显示调试信息
- **参数**:
  - `message`: 调试消息
  - `data`: 可选的调试数据
- **使用场景**: 组件状态调试

```typescript
import { debug } from './warning';

// 调试组件状态
debug('ChannelConfigForm 组件状态', { formData, loading });
```

### 3. 专用警告函数

#### `performanceWarning(condition: boolean, message: string)`
- **功能**: 性能相关警告
- **使用场景**: 性能问题检测

```typescript
import { performanceWarning } from './warning';

// 检查操作耗时
performanceWarning(duration < 1000, `操作耗时 ${duration}ms，可能影响性能`);
```

#### `componentWarning(componentName: string, message: string)`
- **功能**: 组件生命周期警告
- **使用场景**: 组件相关问题

```typescript
import { componentWarning } from './warning';

// 组件生命周期警告
componentWarning('ChannelConfigForm', '组件可能存在问题，请检查生命周期');
```

#### `apiWarning(apiName: string, message: string)`
- **功能**: API调用警告
- **使用场景**: API相关问题

```typescript
import { apiWarning } from './warning';

// API调用警告
if (!apiConfig.url) apiWarning('ChannelConfig', 'API地址不能为空');
```

#### `formWarning(fieldName: string, message: string)`
- **功能**: 表单验证警告
- **使用场景**: 表单相关问题

```typescript
import { formWarning } from './warning';

// 表单字段验证
if (!formData.configName) formWarning('configName', '配置名称不能为空');
```

### 4. 预处理函数

#### `addWarningFn(fn: (message: string, type: string) => string)`
- **功能**: 添加警告信息预处理函数
- **使用场景**: 自定义警告格式

```typescript
import { addWarningFn } from './warning';

// 添加时间戳预处理
addWarningFn((message: string, type: string) => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${type.toUpperCase()}] ${message}`;
});
```

## 在ChannelConfigForm中的应用

### 1. 配置验证

```typescript
import { warning, apiWarning, formWarning } from './warning';

const validateChannelConfig = (config: any) => {
  warning(!config, '通道配置不能为空');
  warning(!config.configName, '配置名称不能为空');
  warning(!config.supplier, '供应商不能为空');
  warning(!config.apiUrl, 'API地址不能为空');
  
  // 检查API方法
  const validMethods = ['GET', 'POST', 'PUT', 'DELETE'];
  warning(!validMethods.includes(config.apiMethod), `不支持的API方法: ${config.apiMethod}`);
};
```

### 2. API配置验证

```typescript
const validateApiConfig = (apiConfig: any) => {
  if (!apiConfig.url) apiWarning('ChannelConfig', 'API地址不能为空');
  if (!apiConfig.method) apiWarning('ChannelConfig', 'API方法不能为空');
  
  // 检查URL格式
  if (apiConfig.url) {
    try {
      new URL(apiConfig.url);
    } catch {
      apiWarning('ChannelConfig', `无效的API地址格式: ${apiConfig.url}`);
    }
  }
};
```

### 3. 表单数据验证

```typescript
const validateFormData = (formData: any) => {
  if (!formData.configName) formWarning('configName', '配置名称不能为空');
  if (!formData.supplier) formWarning('supplier', '供应商不能为空');
  if (!formData.apiUrl) formWarning('apiUrl', 'API地址不能为空');
  if (!formData.apiMethod) formWarning('apiMethod', 'API方法不能为空');
};
```

## 最佳实践

### 1. 合理使用警告级别
- 使用 `warning` 进行一般性验证
- 使用 `error` 处理严重错误
- 使用 `info` 记录操作日志
- 使用 `debug` 进行开发调试

### 2. 提供有意义的警告信息
```typescript
// 好的做法
warning(!config.name, '配置名称不能为空');

// 避免的做法
warning(!config.name, '错误');
```

### 3. 在组件生命周期中使用
```typescript
useEffect(() => {
  componentWarning('ChannelConfigForm', '组件已挂载');
  
  return () => {
    componentWarning('ChannelConfigForm', '组件即将卸载');
  };
}, []);
```

### 4. 性能监控
```typescript
const handleSubmit = async () => {
  const startTime = Date.now();
  
  try {
    await submitData();
  } finally {
    const duration = Date.now() - startTime;
    performanceWarning(duration < 1000, `提交操作耗时 ${duration}ms`);
  }
};
```

## 注意事项

1. **生产环境禁用**: 所有警告函数只在开发环境中生效
2. **控制台输出**: 警告信息会输出到浏览器控制台
3. **性能影响**: 在生产环境中这些函数不会执行，不会影响性能
4. **类型安全**: 使用TypeScript确保类型安全

## 扩展功能

可以根据项目需要扩展更多专用警告函数：

```typescript
// 路由警告
export function routeWarning(routeName: string, message: string): void {
  warning(false, `[Route: ${routeName}] ${message}`);
}

// 权限警告
export function permissionWarning(permission: string, message: string): void {
  warning(false, `[Permission: ${permission}] ${message}`);
}
```
