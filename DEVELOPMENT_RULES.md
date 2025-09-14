# 开发规则与最佳实践
//zx规则
## 🎯 核心原则

### 一次性成功原则
- **目标**：每次修改必须一次性成功，避免反复修改
- **标准**：用户需求100%满足，代码质量100%通过
- **责任**：开发者对每次修改的完整性和正确性负责

## 📋 需求理解阶段规则

### 1. 需求确认规则
```
✅ 必须执行：
- 仔细阅读用户需求，确保100%理解
- 将需求分解为具体的修改点
- 确认修改的优先级和依赖关系
- 如果需求不明确，主动询问确认

❌ 禁止行为：
- 基于假设进行修改
- 跳过需求确认直接开始编码
- 按照自己的理解而不是用户需求修改
- 忽略用户的具体要求
```

### 2. 需求分析模板
```typescript
interface RequirementAnalysis {
  userRequest: string;           // 用户原始需求
  understoodRequirements: {      // 理解的需求
    mainGoal: string;           // 主要目标
    specificChanges: string[];  // 具体修改点
    priority: 'high' | 'medium' | 'low';
    scope: 'frontend' | 'backend' | 'fullstack';
  };
  dependencies: string[];        // 依赖关系
  validationCriteria: string[];  // 验证标准
}
```

## 🔍 代码分析阶段规则

### 3. 系统性分析规则
```
✅ 必须执行：
- 使用工具搜索所有相关文件
- 绘制代码依赖关系图
- 识别所有需要修改的文件
- 确认修改的影响范围
- 分析类型定义的一致性

❌ 禁止行为：
- 只修改部分文件
- 忽略类型定义的一致性
- 不检查组件间的依赖关系
- 跳过影响范围分析
```

### 4. 文件分析检查清单
```typescript
interface FileAnalysis {
  configFiles: string[];        // 配置文件
  typeDefinitions: string[];    // 类型定义文件
  components: string[];         // 组件文件
  services: string[];          // 服务文件
  hooks: string[];             // Hook文件
  backendFiles: string[];      // 后端文件
  databaseFiles: string[];     // 数据库文件
  dependencies: Map<string, string[]>; // 依赖关系
}
```

### 5. 代码搜索策略
```bash
# 1. 语义搜索
codebase_search("关键词")

# 2. 精确搜索
grep_search("具体文本")

# 3. 文件搜索
file_search("文件名")

# 4. 目录分析
list_dir("目录路径")
```

## 🔧 系统性修改阶段规则

### 6. 修改顺序规则
```
优先级顺序：
1. 类型定义文件 (types/*.ts)
2. 配置文件 (config/*.ts)
3. 服务层文件 (service/*.ts)
4. Hook文件 (hooks/*.ts)
5. 组件文件 (components/*.tsx)
6. 页面文件 (pages/*.tsx)
7. 后端文件 (backend/*.js)
8. 数据库文件 (database/*.sql)
```

### 7. 类型一致性规则
```typescript
// 必须确保所有文件使用相同的类型定义
interface TypeConsistency {
  sharedTypes: string;          // 共享类型文件路径
  importStrategy: 'centralized' | 'distributed';
  validationSteps: string[];    // 类型验证步骤
}
```

### 8. 修改验证规则
```
每次修改后必须验证：
□ 语法正确性
□ 类型一致性
□ 导入路径正确性
□ 配置项完整性
□ 组件渲染正常
```

## 🧪 验证测试阶段规则

### 9. 构建验证规则
```bash
# 必须执行的验证步骤
npm run build          # 构建验证
npm run type-check     # 类型检查
npm run lint           # 代码规范检查
npm start              # 启动服务验证
```

### 10. 功能验证规则
```
功能验证检查清单：
□ 页面正常加载
□ 组件正确渲染
□ 选项正确显示
□ 交互功能正常
□ 数据保存成功
□ 错误处理正确
```

### 11. 用户验证规则
```
用户验证步骤：
1. 提供清晰的验证步骤
2. 创建测试用例
3. 检查浏览器控制台
4. 验证所有功能点
5. 确认用户体验
```

## 🎯 特定场景规则

### 12. 前端配置修改规则
```typescript
interface FrontendConfigModification {
  configFile: string;           // 配置文件路径
  optionsToAdd: Array<{value: string, label: string}>;
  optionsToRemove: string[];
  typeDefinitions: string[];    // 相关类型定义
  components: string[];         // 相关组件
  validationSteps: string[];    // 验证步骤
}
```

### 13. 后端数据修改规则
```typescript
interface BackendDataModification {
  dataFile: string;             // 数据文件路径
  changes: Array<{
    field: string;
    oldValue: any;
    newValue: any;
    reason: string;
  }>;
  apiEndpoints: string[];       // 相关API端点
  databaseChanges: string[];    // 数据库变更
}
```

### 14. 组件修改规则
```typescript
interface ComponentModification {
  componentFile: string;        // 组件文件路径
  propsChanges: Array<{
    prop: string;
    oldType: string;
    newType: string;
  }>;
  stateChanges: string[];       // 状态变更
  eventHandlers: string[];      // 事件处理器
  dependencies: string[];       // 依赖组件
}
```

## 🚨 错误处理规则

### 15. 错误识别规则
```
常见错误类型：
1. 类型不匹配错误 (TS2322)
2. 模块找不到错误 (TS2307)
3. 属性不存在错误 (TS2339)
4. 导入路径错误
5. 配置项缺失错误
```

### 16. 错误修复策略
```typescript
interface ErrorFixStrategy {
  errorType: string;            // 错误类型
  rootCause: string;           // 根本原因
  fixSteps: string[];          // 修复步骤
  prevention: string[];        // 预防措施
}
```

## 📊 质量保证规则

### 17. 代码质量检查
```typescript
interface CodeQualityCheck {
  syntax: boolean;              // 语法正确性
  types: boolean;              // 类型一致性
  imports: boolean;            // 导入正确性
  configs: boolean;            // 配置完整性
  components: boolean;         // 组件完整性
  functionality: boolean;      // 功能正确性
}
```

### 18. 用户体验检查
```typescript
interface UserExperienceCheck {
  loading: boolean;            // 页面加载正常
  rendering: boolean;          // 组件渲染正确
  interaction: boolean;        // 交互功能正常
  data: boolean;              // 数据显示正确
  error: boolean;             // 错误处理正确
}
```

## 🔄 持续改进规则

### 19. 经验总结规则
```
每次修改后必须总结：
□ 成功经验
□ 失败教训
□ 改进建议
□ 规则更新
□ 知识积累
```

### 20. 规则更新机制
```typescript
interface RuleUpdate {
  trigger: string;             // 触发条件
  analysis: string;           // 分析结果
  improvement: string;        // 改进措施
  ruleUpdate: string;        // 规则更新
  validation: string;        // 验证方法
}
```

## 📝 执行检查清单

### 开发前检查
```
□ 需求理解100%确认
□ 代码分析完整
□ 修改计划制定
□ 依赖关系明确
□ 验证步骤准备
```

### 开发中检查
```
□ 按顺序修改文件
□ 类型定义统一
□ 配置项完整
□ 组件功能正常
□ 错误及时修复
```

### 开发后检查
```
□ 构建成功通过
□ 功能验证完成
□ 用户体验良好
□ 错误处理正确
□ 文档更新完整
```

## 🎯 成功标准

### 一次性成功标准
1. **需求满足度**：100%满足用户需求
2. **代码质量**：100%通过质量检查
3. **功能正确性**：100%功能正常工作
4. **用户体验**：100%用户体验良好
5. **错误处理**：100%错误处理正确

### 失败预防措施
1. **系统性分析**：确保分析完整
2. **顺序性修改**：按依赖关系修改
3. **一致性检查**：确保类型和配置一致
4. **全面性验证**：验证所有功能点
5. **用户确认**：获得用户最终确认

---

**记住**：每次修改都是一次机会，必须一次性成功。失败不是选项，成功是唯一标准。


