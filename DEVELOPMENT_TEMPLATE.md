# 开发执行模板
//zx规则
## 🎯 任务开始前检查

### 1. 需求理解确认
```typescript
// 用户需求分析
const userRequirement = {
  originalRequest: "用户原始需求",
  understoodGoal: "理解的目标",
  specificChanges: [
    "具体修改点1",
    "具体修改点2",
    "具体修改点3"
  ],
  priority: "high" | "medium" | "low",
  scope: "frontend" | "backend" | "fullstack"
};

// 需求确认
const requirementConfirmation = {
  isClear: boolean,           // 需求是否清晰
  isComplete: boolean,        // 需求是否完整
  needsClarification: string[], // 需要澄清的问题
  validationCriteria: string[] // 验证标准
};
```

### 2. 代码分析计划
```typescript
// 文件分析计划
const fileAnalysisPlan = {
  searchKeywords: [
    "关键词1",
    "关键词2",
    "关键词3"
  ],
  expectedFiles: [
    "预期文件1",
    "预期文件2",
    "预期文件3"
  ],
  dependencies: {
    "文件1": ["依赖文件1", "依赖文件2"],
    "文件2": ["依赖文件3", "依赖文件4"]
  }
};
```

## 🔍 代码分析执行

### 3. 系统性搜索
```bash
# 执行搜索命令
codebase_search("主要关键词");
grep_search("具体文本");
file_search("文件名");
list_dir("目录路径");
```

### 4. 依赖关系分析
```typescript
// 依赖关系图
const dependencyGraph = {
  typeDefinitions: {
    primary: "主要类型定义文件",
    related: ["相关类型文件1", "相关类型文件2"]
  },
  configFiles: {
    primary: "主要配置文件",
    related: ["相关配置文件1", "相关配置文件2"]
  },
  components: {
    primary: "主要组件文件",
    related: ["相关组件文件1", "相关组件文件2"]
  },
  services: {
    primary: "主要服务文件",
    related: ["相关服务文件1", "相关服务文件2"]
  },
  backendFiles: {
    primary: "主要后端文件",
    related: ["相关后端文件1", "相关后端文件2"]
  }
};
```

## 🔧 修改执行计划

### 5. 修改顺序制定
```typescript
// 修改执行顺序
const modificationOrder = [
  {
    step: 1,
    file: "类型定义文件",
    action: "更新类型定义",
    validation: "类型检查通过"
  },
  {
    step: 2,
    file: "配置文件",
    action: "更新配置选项",
    validation: "配置项完整"
  },
  {
    step: 3,
    file: "服务文件",
    action: "更新服务逻辑",
    validation: "服务功能正常"
  },
  {
    step: 4,
    file: "组件文件",
    action: "更新组件配置",
    validation: "组件渲染正常"
  },
  {
    step: 5,
    file: "后端文件",
    action: "更新后端数据",
    validation: "数据一致性"
  }
];
```

### 6. 修改执行检查
```typescript
// 每次修改后的检查
const modificationCheck = {
  syntax: {
    status: boolean,
    errors: string[]
  },
  types: {
    status: boolean,
    errors: string[]
  },
  imports: {
    status: boolean,
    errors: string[]
  },
  configs: {
    status: boolean,
    errors: string[]
  },
  components: {
    status: boolean,
    errors: string[]
  }
};
```

## 🧪 验证执行计划

### 7. 构建验证
```bash
# 构建验证步骤
npm run build
npm run type-check
npm run lint
npm start
```

### 8. 功能验证
```typescript
// 功能验证检查清单
const functionalValidation = {
  pageLoading: {
    status: boolean,
    issues: string[]
  },
  componentRendering: {
    status: boolean,
    issues: string[]
  },
  optionDisplay: {
    status: boolean,
    issues: string[]
  },
  interaction: {
    status: boolean,
    issues: string[]
  },
  dataSaving: {
    status: boolean,
    issues: string[]
  },
  errorHandling: {
    status: boolean,
    issues: string[]
  }
};
```

### 9. 用户验证
```typescript
// 用户验证步骤
const userValidation = {
  steps: [
    "步骤1: 访问相关页面",
    "步骤2: 执行主要功能",
    "步骤3: 检查选项显示",
    "步骤4: 测试交互功能",
    "步骤5: 验证数据保存"
  ],
  expectedResults: [
    "预期结果1",
    "预期结果2",
    "预期结果3"
  ],
  actualResults: [
    "实际结果1",
    "实际结果2",
    "实际结果3"
  ]
};
```

## 📝 执行记录模板

### 10. 开发过程记录
```typescript
// 开发过程记录
const developmentRecord = {
  startTime: "开始时间",
  endTime: "结束时间",
  duration: "持续时间",
  
  // 需求阶段
  requirementPhase: {
    analysis: "需求分析结果",
    confirmation: "需求确认状态",
    issues: ["问题1", "问题2"]
  },
  
  // 分析阶段
  analysisPhase: {
    filesFound: ["找到的文件1", "找到的文件2"],
    dependencies: "依赖关系分析",
    impactScope: "影响范围分析"
  },
  
  // 修改阶段
  modificationPhase: {
    filesModified: ["修改的文件1", "修改的文件2"],
    changes: ["修改内容1", "修改内容2"],
    issues: ["遇到的问题1", "遇到的问题2"]
  },
  
  // 验证阶段
  validationPhase: {
    buildStatus: "构建状态",
    functionalStatus: "功能状态",
    userValidation: "用户验证状态"
  }
};
```

### 11. 质量检查记录
```typescript
// 质量检查记录
const qualityCheckRecord = {
  codeQuality: {
    syntax: boolean,
    types: boolean,
    imports: boolean,
    configs: boolean,
    components: boolean
  },
  
  userExperience: {
    loading: boolean,
    rendering: boolean,
    interaction: boolean,
    data: boolean,
    error: boolean
  },
  
  functionality: {
    mainFeatures: boolean,
    edgeCases: boolean,
    errorHandling: boolean,
    performance: boolean
  }
};
```

## 🎯 成功标准检查

### 12. 成功标准验证
```typescript
// 成功标准检查
const successCriteria = {
  requirementSatisfaction: {
    target: 100,
    actual: number,
    status: boolean
  },
  
  codeQuality: {
    target: 100,
    actual: number,
    status: boolean
  },
  
  functionality: {
    target: 100,
    actual: number,
    status: boolean
  },
  
  userExperience: {
    target: 100,
    actual: number,
    status: boolean
  },
  
  errorHandling: {
    target: 100,
    actual: number,
    status: boolean
  }
};
```

### 13. 最终确认
```typescript
// 最终确认检查
const finalConfirmation = {
  allRequirementsMet: boolean,
  allQualityChecksPassed: boolean,
  allFunctionalityWorking: boolean,
  userConfirmed: boolean,
  documentationUpdated: boolean,
  
  summary: {
    success: boolean,
    issues: string[],
    improvements: string[],
    lessons: string[]
  }
};
```

## 🚨 错误处理模板

### 14. 错误记录模板
```typescript
// 错误记录
const errorRecord = {
  errorType: "错误类型",
  errorMessage: "错误信息",
  errorLocation: "错误位置",
  rootCause: "根本原因",
  fixSteps: ["修复步骤1", "修复步骤2"],
  prevention: ["预防措施1", "预防措施2"],
  status: "resolved" | "pending" | "failed"
};
```

### 15. 经验总结模板
```typescript
// 经验总结
const experienceSummary = {
  successFactors: ["成功因素1", "成功因素2"],
  failureFactors: ["失败因素1", "失败因素2"],
  improvements: ["改进建议1", "改进建议2"],
  ruleUpdates: ["规则更新1", "规则更新2"],
  knowledgeGained: ["获得的知识1", "获得的知识2"]
};
```

---

## 📋 使用说明

### 如何使用这个模板

1. **任务开始时**：
   - 复制模板到新的文档
   - 填写需求理解部分
   - 制定代码分析计划

2. **分析阶段**：
   - 执行系统性搜索
   - 分析依赖关系
   - 制定修改顺序

3. **修改阶段**：
   - 按顺序执行修改
   - 每次修改后进行检查
   - 记录修改过程

4. **验证阶段**：
   - 执行构建验证
   - 执行功能验证
   - 执行用户验证

5. **总结阶段**：
   - 检查成功标准
   - 记录经验教训
   - 更新规则和模板

### 关键要点

- **必须严格按照模板执行**
- **每个步骤都要记录**
- **发现问题立即修复**
- **确保一次性成功**
- **总结经验教训**

**记住**：这个模板是确保一次性成功的工具，必须严格执行每个步骤。


