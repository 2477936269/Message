/**
 * 第三方企业微信服务配置
 */

// 腾讯云企业微信服务配置
const tencentConfig = {
  provider: 'tencent',
  secretId: process.env.TENCENT_SECRET_ID || 'your_tencent_secret_id',
  secretKey: process.env.TENCENT_SECRET_KEY || 'your_tencent_secret_key',
  region: 'ap-beijing'
};

// 阿里云企业微信服务配置
const aliyunConfig = {
  provider: 'aliyun',
  accessKeyId: process.env.ALIYUN_ACCESS_KEY_ID || 'your_aliyun_access_key_id',
  accessKeySecret: process.env.ALIYUN_ACCESS_KEY_SECRET || 'your_aliyun_access_key_secret',
  region: 'cn-hangzhou'
};

// 自定义第三方服务配置
const customConfig = {
  provider: 'custom',
  baseUrl: process.env.CUSTOM_WECOM_BASE_URL || 'https://your-custom-service.com',
  apiKey: process.env.CUSTOM_WECOM_API_KEY || 'your_custom_api_key'
};

// 默认配置（使用腾讯云）
const defaultConfig = tencentConfig;

module.exports = {
  tencent: tencentConfig,
  aliyun: aliyunConfig,
  custom: customConfig,
  default: defaultConfig
};

