/**
 * 企业微信通道配置模板
 * 基于企业微信发送应用消息接口文档：https://developer.work.weixin.qq.com/document/path/90236
 */

export interface WeChatConfig {
  // ===== 核心必选配置（缺少则无法调用接口） =====
  corpId: string;           // 企业ID（Corpid）
  secret: string;           // 应用密钥（Secret）
  agentId: string;          // 应用ID（Agentid）

  // ===== 功能必选配置（场景需要则必选） =====
  safe?: number;            // 安全模式：0-普通消息，1-保密消息
  enableDuplicateCheck?: number;  // 重复消息检查：0-关闭，1-开启
  duplicateCheckInterval?: number; // 重复检查间隔（秒）

  // ===== 可选配置（增强功能） =====
  token?: string;           // Token（回调消息时使用）
  encodingAESKey?: string;  // EncodingAESKey（回调消息时使用）
  securityLevel?: 'plain' | 'compatible' | 'safe'; // 安全级别

  // ===== 消息类型支持配置 =====
  supportedMessageTypes: string[];

  // ===== 重试和超时配置 =====
  retry?: {
    maxRetries: number;     // 最大重试次数
    retryDelay: number;     // 重试延迟（毫秒）
    timeout: number;        // 请求超时（毫秒）
  };

  // ===== 用户管理配置 =====
  userManagement?: {
    syncUsers: boolean;     // 是否同步用户信息
    userCacheExpire: number; // 用户缓存过期时间（秒）
    departmentCacheExpire: number; // 部门缓存过期时间（秒）
  };
}

/**
 * 企业微信配置模板（完整版）
 */
export const wechatConfigTemplate: WeChatConfig = {
  // 核心必选配置
  corpId: 'ww_xxxxxxxx',
  secret: 'your_secret_here',
  agentId: '1000001',

  // 功能必选配置
  safe: 0, // 普通消息
  enableDuplicateCheck: 0, // 关闭重复检查
  duplicateCheckInterval: 1800, // 默认1800秒

  // 可选配置
  securityLevel: 'plain',
  supportedMessageTypes: ['text', 'textcard', 'markdown'],

  // 重试配置
  retry: {
    maxRetries: 3,
    retryDelay: 1000,
    timeout: 5000
  },

  // 用户管理配置
  userManagement: {
    syncUsers: false,
    userCacheExpire: 3600,
    departmentCacheExpire: 7200
  }
};

/**
 * 企业微信配置模板（最小版 - 仅包含必选配置）
 */
export const wechatConfigTemplateMinimal: WeChatConfig = {
  // 核心必选配置
  corpId: 'ww_xxxxxxxx',
  secret: 'your_secret_here',
  agentId: '1000001',

  // 消息类型支持
  supportedMessageTypes: ['text']
};

/**
 * 企业微信配置验证规则
 */
export const wechatConfigValidation = {
  // 核心必选配置验证
  corpId: {
    required: true,
    pattern: /^ww_[a-zA-Z0-9]{8,}$/,
    message: '企业ID格式不正确，应以ww_开头，长度至少10位'
  },
  secret: {
    required: true,
    minLength: 32,
    message: '应用密钥长度不能少于32位'
  },
  agentId: {
    required: true,
    pattern: /^\d+$/,
    message: '应用ID必须是数字'
  },

  // 功能必选配置验证
  safe: {
    required: false,
    pattern: /^[01]$/,
    message: '安全模式只能是0（普通消息）或1（保密消息）'
  },
  enableDuplicateCheck: {
    required: false,
    pattern: /^[01]$/,
    message: '重复消息检查只能是0（关闭）或1（开启）'
  },
  duplicateCheckInterval: {
    required: false,
    pattern: /^\d+$/,
    min: 0,
    max: 14400,
    message: '重复检查间隔必须在0-14400秒之间'
  },

  // 可选配置验证
  token: {
    required: false,
    pattern: /^[a-zA-Z0-9]{3,32}$/,
    message: 'Token长度应在3-32位之间'
  },
  encodingAESKey: {
    required: false,
    pattern: /^[a-zA-Z0-9]{43}$/,
    message: 'EncodingAESKey必须是43位字符'
  }
};

/**
 * 企业微信消息类型配置（基于官方文档）
 */
export const wechatMessageTypes = {
  text: {
    name: '文本消息',
    maxLength: 2048,
    description: '支持纯文本内容，最大2048字节',
    requiredFields: ['content'],
    example: {
      content: '你好，这是测试消息'
    }
  },
  image: {
    name: '图片消息',
    maxSize: 2 * 1024 * 1024, // 2MB
    description: '支持JPG、PNG格式，最大2MB',
    requiredFields: ['media_id'],
    example: {
      media_id: 'MEDIA_ID'
    }
  },
  voice: {
    name: '语音消息',
    maxSize: 2 * 1024 * 1024, // 2MB
    description: '支持AMR格式，最大2MB',
    requiredFields: ['media_id'],
    example: {
      media_id: 'MEDIA_ID'
    }
  },
  video: {
    name: '视频消息',
    maxSize: 10 * 1024 * 1024, // 10MB
    description: '支持MP4格式，最大10MB',
    requiredFields: ['media_id', 'title', 'description'],
    example: {
      media_id: 'MEDIA_ID',
      title: '视频标题',
      description: '视频描述'
    }
  },
  file: {
    name: '文件消息',
    maxSize: 20 * 1024 * 1024, // 20MB
    description: '支持任意格式文件，最大20MB',
    requiredFields: ['media_id'],
    example: {
      media_id: 'MEDIA_ID'
    }
  },
  textcard: {
    name: '文本卡片',
    maxLength: 2048,
    description: '支持标题、描述、链接',
    requiredFields: ['title', 'description', 'url'],
    example: {
      title: '卡片标题',
      description: '卡片描述',
      url: 'https://example.com',
      btntxt: '详情'
    }
  },
  news: {
    name: '图文消息',
    maxArticles: 8,
    description: '支持多图文，最多8篇文章',
    requiredFields: ['articles'],
    example: {
      articles: [{
        title: '图文标题',
        description: '图文描述',
        url: 'https://example.com',
        picurl: 'https://example.com/image.jpg'
      }]
    }
  },
  mpnews: {
    name: '图文消息(mpnews)',
    maxArticles: 8,
    description: '支持永久素材，最多8篇文章',
    requiredFields: ['media_id'],
    example: {
      media_id: 'MEDIA_ID'
    }
  },
  markdown: {
    name: 'Markdown消息',
    maxLength: 2048,
    description: '支持Markdown语法，最大2048字节',
    requiredFields: ['content'],
    example: {
      content: '**粗体** *斜体* [链接](https://example.com)'
    }
  }
};

/**
 * 验证企业微信配置
 */
export function validateWeChatConfig(config: Partial<WeChatConfig>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // 验证核心必选字段
  if (!config.corpId) {
    errors.push('企业ID不能为空');
  } else if (!wechatConfigValidation.corpId.pattern.test(config.corpId)) {
    errors.push(wechatConfigValidation.corpId.message);
  }

  if (!config.secret) {
    errors.push('应用密钥不能为空');
  } else if (config.secret.length < wechatConfigValidation.secret.minLength) {
    errors.push(wechatConfigValidation.secret.message);
  }

  if (!config.agentId) {
    errors.push('应用ID不能为空');
  } else if (!wechatConfigValidation.agentId.pattern.test(config.agentId)) {
    errors.push(wechatConfigValidation.agentId.message);
  }

  // 验证功能必选字段
  if (config.safe !== undefined && !wechatConfigValidation.safe.pattern.test(config.safe.toString())) {
    errors.push(wechatConfigValidation.safe.message);
  }

  if (config.enableDuplicateCheck !== undefined && !wechatConfigValidation.enableDuplicateCheck.pattern.test(config.enableDuplicateCheck.toString())) {
    errors.push(wechatConfigValidation.enableDuplicateCheck.message);
  }

  if (config.duplicateCheckInterval !== undefined) {
    const interval = parseInt(config.duplicateCheckInterval.toString());
    if (isNaN(interval) || interval < 0 || interval > 14400) {
      errors.push(wechatConfigValidation.duplicateCheckInterval.message);
    }
  }

  // 验证可选字段
  if (config.token && !wechatConfigValidation.token.pattern.test(config.token)) {
    errors.push(wechatConfigValidation.token.message);
  }

  if (config.encodingAESKey && !wechatConfigValidation.encodingAESKey.pattern.test(config.encodingAESKey)) {
    errors.push(wechatConfigValidation.encodingAESKey.message);
  }

  // 验证消息类型
  if (!config.supportedMessageTypes || config.supportedMessageTypes.length === 0) {
    errors.push('至少需要支持一种消息类型');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * 生成企业微信配置JSON示例
 */
export function generateWeChatConfigExample(type: 'full' | 'minimal' = 'full'): string {
  const template = type === 'full' ? wechatConfigTemplate : wechatConfigTemplateMinimal;
  return JSON.stringify(template, null, 2);
}

/**
 * 获取企业微信API文档链接
 */
export const wechatApiDocs = {
  overview: 'https://developer.work.weixin.qq.com/document/path/90664',
  message: 'https://developer.work.weixin.qq.com/document/path/90236',
  user: 'https://developer.work.weixin.qq.com/document/path/90195',
  department: 'https://developer.work.weixin.qq.com/document/path/90208',
  accessToken: 'https://developer.work.weixin.qq.com/document/path/91039'
};

/**
 * 配置项说明文档
 */
export const wechatConfigDocs = {
  // 核心必选配置说明
  coreRequired: {
    corpId: '企业在微信生态的唯一标识，所有接口调用都依赖它确定"哪个企业"',
    secret: '与corpid配合获取access_token（接口调用凭证），相当于应用的"密码"',
    agentId: '自建应用的唯一ID，确定"用哪个应用发消息"，需在企业微信管理后台创建应用后获取'
  },

  // 功能必选配置说明
  functionalRequired: {
    safe: '发"保密消息"（有水印、不可转发）时必选1，普通消息填0（默认）',
    enableDuplicateCheck: '需"防刷屏"时必选1，开启后1800秒内相同内容不重复发；否则填0（默认关闭）',
    duplicateCheckInterval: '开启重复检查后必选，设置"多久内算重复"（最大14400秒，默认1800）'
  },

  // 可选配置说明
  optional: {
    token: '接收企业微信"回调消息"时必选（如消息已读回执），单纯发消息无需填',
    encodingAESKey: '接收回调消息时必选，用于消息解密，单纯发消息无需填',
    securityLevel: '安全级别：plain-明文，compatible-兼容，safe-安全模式'
  }
};
