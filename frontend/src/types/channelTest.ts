// 测试类型枚举
export enum TestType {
  CONNECTION = 'connection',    // 连接测试
  TEMPLATE = 'template',        // 模板测试
  FULL = 'full'                 // 完整测试
}

// 测试结果接口
export interface TestResult {
  type: TestType;
  success: boolean;
  responseTime: number;
  details: {
    connection?: ConnectionTestResult;
    template?: TemplateTestResult;
    full?: FullTestResult;
  };
  error?: string;
}

// 连接测试结果
export interface ConnectionTestResult {
  connected: boolean;
  responseTime: number;
  errorMessage?: string;
  configValid: boolean;
}

// 模板测试结果
export interface TemplateTestResult {
  rendered: boolean;
  content: {
    sms?: string;
    email?: string;
    wechat?: any;
    dingtalk?: any;
  };
  variables: Record<string, any>;
  errors?: string[];
}

// 完整测试结果
export interface FullTestResult {
  messageId: string;
  sentChannels: string[];
  failedChannels: string[];
  totalTime: number;
  details: Record<string, any>;
}

// 测试选项接口
export interface TestOptions {
  testType: TestType;
  templateId?: string;
  testData?: Record<string, any>;
  previewMode?: boolean;
}

// 测试数据配置
export interface TestDataConfig {
  sms: {
    phone: string;
    content: string;
  };
  email: {
    email: string;
    subject: string;
    content: string;
  };
  wechat: {
    userId: string;
    content: string;
  };
  dingtalk: {
    userId: string;
    content: string;
  };
}

// 消息预览接口
export interface MessagePreview {
  channelType: string;
  content: string;
  rendered: boolean;
  error?: string;
}

