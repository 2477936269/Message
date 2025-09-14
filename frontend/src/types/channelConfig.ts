// 通道配置相关类型定义

// 通道类型枚举
export type ChannelType = 'sms' | 'email' | 'wechat' | 'wecom' | 'dingtalk';

// 供应商类型枚举
export type SupplierType = '阿里云' | '腾讯云' | '钉钉' | '企业微信' | '自建' | 'SendGrid' | '华为云' | '网易云';

// HTTP方法类型
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

// 参数类型
export type ParamType = 'string' | 'number' | 'boolean' | 'json' | 'file';

// 接口调用配置
export interface ApiConfig {
  url: string;
  port?: number;
  method: HttpMethod;
  headers?: Record<string, string>;
  timeout?: number;
  retryCount?: number;
  retryDelay?: number;
}

// 参数配置项
export interface ConfigParam {
  key: string;
  value: string;
  type: ParamType;
  isSensitive: boolean; // 是否为敏感信息（密码、密钥等）
  required: boolean;
  description?: string;
  defaultValue?: string;
}

// 通道特定配置
export interface ChannelSpecificConfig {
  // 短信通道配置
  sms?: {
    signName?: string; // 短信签名
    templateCode?: string; // 模板代码
    region?: string; // 地域
  };
  // 微信通道配置
  wechat?: {
    appId?: string;
    appSecret?: string;
    templateId?: string;
  };
  // 企业微信通道配置
  wecom?: {
    corpId?: string;
    agentId?: string;
    secret?: string;
  };
  // 钉钉通道配置
  dingtalk?: {
    appKey?: string;
    appSecret?: string;
    agentId?: string;
  };
  // 邮件通道配置
  email?: {
    smtpHost?: string;
    smtpPort?: number;
    username?: string;
    password?: string;
    fromAddress?: string;
    fromName?: string;
  };
}

// 通道配置实体
export interface ChannelConfig {
  id: string;
  configName: string;
  channelId: string;
  channelName?: string; // 关联的通道名称
  channelType: ChannelType; // 通道类型
  supplier: SupplierType;
  apiConfig?: ApiConfig; // 接口调用配置
  params?: ConfigParam[]; // 参数配置列表
  channelSpecific: ChannelSpecificConfig; // 通道特定配置
  status: 'enabled' | 'disabled';
  remark?: string;
  testResult?: {
    success: boolean;
    message: string;
    timestamp: string;
  };
  createdAt: string;
  updatedAt: string;
}

// 通道配置查询参数
export interface ChannelConfigQueryParams {
  pageNum?: number;
  pageSize?: number;
  configName?: string;
  channelId?: string;
  channelType?: ChannelType;
  supplier?: SupplierType;
  status?: string;
  dateRange?: any[];
  startTime?: string;
  endTime?: string;
}

// 创建通道配置参数
export interface CreateChannelConfigParams {
  configName: string;
  channelId: string;
  channelType: ChannelType;
  supplier: SupplierType;
  apiConfig: ApiConfig;
  params: ConfigParam[];
  channelSpecific: ChannelSpecificConfig;
  status?: string;
  remark?: string;
}

// 更新通道配置参数
export interface UpdateChannelConfigParams extends CreateChannelConfigParams {
  id: string;
}

// 配置参数表单项
export interface ConfigParamFormItem {
  key: string;
  value: string;
  type: ParamType;
  isSensitive: boolean;
  required: boolean;
  description?: string;
  defaultValue?: string;
}

// 通道配置表单数据
export interface ChannelConfigFormData {
  configName: string;
  channelId: string;
  channelType: ChannelType;
  supplier: SupplierType;
  apiConfig: ApiConfig;
  params: ConfigParamFormItem[];
  channelSpecific: ChannelSpecificConfig;
  status: string;
  remark?: string;
}

// 模板测试配置
export interface TemplateTestConfig {
  templateId: string;
  channelConfigId: string;
  receiver: string;
  variables: Record<string, any>;
  channelType: ChannelType;
}

// 测试结果
export interface TestResult {
  success: boolean;
  message: string;
  data?: any;
  timestamp: string;
  channelConfigId: string;
  templateId?: string;
}






