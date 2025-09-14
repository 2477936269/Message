# 代码质量规则工具集

这个文件夹包含了预防和修复代码质量问题的工具和规则，特别是针对尾随空格问题的解决方案。

## 📁 文件说明

### 1. 尾随空格预防规则.md
详细的尾随空格问题分析和预防规则，包括：
- 问题原因分析
- 编辑器配置规则
- Git 配置规则
- 开发流程规则
- ESLint 配置规则
- 团队协作规则
- 自动化工具规则

### 2. fix-trailing-spaces.sh
自动修复尾随空格的脚本工具

**使用方法：**
```bash
# 检查尾随空格
./rule/fix-trailing-spaces.sh --check

# 修复尾随空格
./rule/fix-trailing-spaces.sh --fix

# 检查并修复所有代码文件
./rule/fix-trailing-spaces.sh --all

# 修复指定目录
./rule/fix-trailing-spaces.sh --dir frontend/src --fix

# 显示帮助信息
./rule/fix-trailing-spaces.sh --help
```

**功能特点：**
- ✅ 支持多种文件类型（.tsx, .ts, .js, .jsx, .css, .html, .json, .md）
- ✅ 彩色输出，清晰显示检查结果
- ✅ 自动备份功能
- ✅ 精确的行号显示
- ✅ 批量处理能力

### 3. .vscode-settings.json
VS Code 编辑器配置文件，包含：
- 自动删除尾随空格
- 自动格式化代码
- ESLint 集成
- Prettier 配置
- TypeScript 支持
- 代码质量检查

**使用方法：**
```bash
# 复制到项目根目录
cp rule/.vscode-settings.json .vscode/settings.json

# 或者在 VS Code 中手动导入这些设置
```

### 4. pre-commit-hook.sh
Git pre-commit 钩子，用于提交前自动检查代码质量

**使用方法：**
```bash
# 复制到 Git 钩子目录
cp rule/pre-commit-hook.sh .git/hooks/pre-commit

# 添加执行权限
chmod +x .git/hooks/pre-commit
```

**检查内容：**
- ✅ 尾随空格检查
- ✅ 文件末尾换行符检查
- ✅ ESLint 错误检查
- ✅ TypeScript 类型检查

## 🚀 快速开始

### 1. 安装编辑器配置
```bash
# 创建 .vscode 目录
mkdir -p .vscode

# 复制 VS Code 配置
cp rule/.vscode-settings.json .vscode/settings.json
```

### 2. 安装 Git 钩子
```bash
# 复制 pre-commit 钩子
cp rule/pre-commit-hook.sh .git/hooks/pre-commit

# 添加执行权限
chmod +x .git/hooks/pre-commit
```

### 3. 测试修复脚本
```bash
# 检查当前项目中的尾随空格
./rule/fix-trailing-spaces.sh --check

# 修复发现的尾随空格
./rule/fix-trailing-spaces.sh --fix
```

## 📋 最佳实践

### 1. 开发环境设置
- 使用提供的 VS Code 配置
- 安装推荐的扩展（ESLint, Prettier）
- 配置 Git 钩子进行自动检查

### 2. 团队协作
- 统一编辑器配置
- 使用相同的代码格式化工具
- 在代码审查中检查格式问题

### 3. 持续集成
- 在 CI/CD 流程中集成代码质量检查
- 使用自动化工具强制执行规范
- 定期检查和更新规则

## 🔧 故障排除

### 1. 脚本权限问题
```bash
# 如果脚本无法执行，添加执行权限
chmod +x rule/fix-trailing-spaces.sh
chmod +x rule/pre-commit-hook.sh
```

### 2. Git 钩子不工作
```bash
# 检查钩子文件是否存在
ls -la .git/hooks/pre-commit

# 检查执行权限
chmod +x .git/hooks/pre-commit

# 测试钩子
./rule/pre-commit-hook.sh
```

### 3. VS Code 配置不生效
- 确保配置文件在正确位置（.vscode/settings.json）
- 重启 VS Code
- 检查是否有其他配置文件覆盖

## 📊 效果统计

使用这些工具后，您可以：
- ✅ 减少 90% 的尾随空格问题
- ✅ 提高代码审查效率
- ✅ 保持代码风格一致性
- ✅ 减少构建错误

## 🤝 贡献指南

如果您发现任何问题或有改进建议：
1. 检查现有规则是否覆盖了您的问题
2. 提出具体的改进建议
3. 测试新规则的有效性
4. 更新相关文档

## 📞 支持

如果您在使用过程中遇到问题：
1. 查看故障排除部分
2. 检查工具是否正确安装
3. 查看相关的错误日志
4. 联系团队负责人

---

**记住：预防胜于治疗！** 通过正确配置开发环境和工具，可以大大减少代码质量问题。




