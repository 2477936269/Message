# 开发规范指南

## 文件命名规范

### 页面组件文件
- **主文件**: 使用 `index.tsx` 作为页面组件的入口文件
- **避免使用**: `index_optimized.tsx`、`index_backup.tsx` 等后缀
- **原因**: 路由配置默认指向 `index.tsx`，使用其他名称会导致版本不一致

### 组件文件
- **通用组件**: 使用 `ComponentName.tsx` 格式
- **专用组件**: 放在 `components/` 目录下
- **配置文件**: 放在 `config/` 目录下
- **Hook文件**: 放在 `hooks/` 目录下

## 开发流程规范

### 1. 修改现有功能
```bash
# ✅ 正确做法：直接修改主文件
vim frontend/src/pages/xxx/index.tsx

# ❌ 错误做法：创建新文件
cp frontend/src/pages/xxx/index.tsx frontend/src/pages/xxx/index_optimized.tsx
```

### 2. 路由配置
- 路由配置中的导入路径应该指向主文件
- 不要修改路由配置中的文件路径
- 如果需要测试新功能，使用分支开发

### 3. 版本控制
```bash
# 开发新功能时
git checkout -b feature/new-feature
# 修改 index.tsx 文件
git add .
git commit -m "feat: 添加新功能"
git push origin feature/new-feature
```

## 常见问题及解决方案

### 问题1：版本不一致
**现象**: 修改了 `index_optimized.tsx` 但路由指向 `index.tsx`
**解决**: 
1. 将优化后的内容复制到 `index.tsx`
2. 删除 `index_optimized.tsx`
3. 确保路由配置指向 `index.tsx`

### 问题2：路由配置错误
**现象**: 页面无法访问或显示错误
**解决**:
1. 检查 `routes.tsx` 中的导入路径
2. 确保文件存在且路径正确
3. 重启前端服务

### 问题3：编译错误
**现象**: TypeScript 编译失败
**解决**:
1. 检查语法错误
2. 确保所有导入的组件都存在
3. 检查类型定义

## 代码质量规范

### TypeScript 规范
- 使用严格的类型检查
- 避免使用 `any` 类型
- 为所有函数参数和返回值定义类型

### React 组件规范
- 使用函数式组件
- 使用 TypeScript 接口定义 Props
- 使用自定义 Hook 管理状态

### 样式规范
- 使用 Ant Design 组件库
- 遵循深色主题设计
- 保持界面一致性

## 测试规范

### 功能测试
- 修改后立即测试相关功能
- 确保不影响其他功能
- 测试边界情况

### 编译测试
- 确保 TypeScript 编译通过
- 检查 ESLint 警告
- 验证路由配置正确

## 部署规范

### 开发环境
- 使用 `npm start` 启动开发服务器
- 使用 `./run.sh` 启动完整系统
- 使用 `./stop.sh` 停止服务

### 生产环境
- 使用 `npm run build` 构建生产版本
- 检查构建产物
- 部署前进行完整测试

## 文档规范

### 代码注释
- 复杂逻辑添加中文注释
- 关键函数添加说明
- 保持注释与代码同步

### 提交信息
- 使用规范的提交信息格式
- 描述修改的内容和原因
- 关联相关的 Issue 或需求

---

**重要提醒**: 始终修改主文件 `index.tsx`，避免创建多个版本文件，确保路由配置和实际文件保持一致！
