import {
  warning,
  error,
  info,
  debug,
  performanceWarning,
  componentWarning,
  apiWarning,
  formWarning,
  addWarningFn
} from './warning';

// 示例：添加自定义预处理函数
addWarningFn((message: string, type: string) => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${type.toUpperCase()}] ${message}`;
});

// 示例：在组件中使用警告函数
export function useWarningExamples() {

  // 基础警告使用
  const validateConfig = (config: any) => {
    warning(!config, '配置对象不能为空');
    warning(!config.name, '配置名称不能为空');
    warning(!config.apiUrl, 'API地址不能为空');
  };

  // 错误信息使用
  const validateApiResponse = (response: any) => {
    error(!!response, 'API响应不能为空');
    error(!!response.success, 'API调用失败');
  };

  // 信息提示使用
  const logUserAction = (action: string) => {
    info(false, `用户执行了操作: ${action}`);
  };

  // 调试信息使用
  const debugComponentState = (componentName: string, state: any) => {
    debug(`${componentName} 组件状态`, state);
  };

  // 性能警告使用
  const checkPerformance = (operation: string, duration: number) => {
    performanceWarning(duration < 1000, `${operation} 操作耗时 ${duration}ms，可能影响性能`);
  };

  // 组件生命周期警告
  const checkComponentLifecycle = (componentName: string) => {
    componentWarning(componentName, '组件可能存在问题，请检查生命周期');
  };

  // API调用警告
  const checkApiCall = (apiName: string, params: any) => {
    if (!params) apiWarning(apiName, 'API调用缺少必要参数');
  };

  // 表单验证警告
  const validateFormField = (fieldName: string, value: any) => {
    if (!value) formWarning(fieldName, '表单字段不能为空');
  };

  return {
    validateConfig,
    validateApiResponse,
    logUserAction,
    debugComponentState,
    checkPerformance,
    checkComponentLifecycle,
    checkApiCall,
    validateFormField
  };
}

// 示例：在ChannelConfigForm组件中使用
export function useChannelConfigWarnings() {

  const validateChannelConfig = (config: any) => {
    warning(!config, '通道配置不能为空');
    warning(!config.configName, '配置名称不能为空');
    warning(!config.supplier, '供应商不能为空');
    warning(!config.apiUrl, 'API地址不能为空');

    // 检查API方法
    const validMethods = ['GET', 'POST', 'PUT', 'DELETE'];
    warning(!validMethods.includes(config.apiMethod), `不支持的API方法: ${config.apiMethod}`);

    // 检查参数配置
    if (config.params && Array.isArray(config.params)) {
      config.params.forEach((param: any, index: number) => {
        warning(!param.key, `参数 ${index + 1} 缺少键名`);
        warning(!param.value, `参数 ${index + 1} 缺少值`);
      });
    }
  };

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

  const validateFormData = (formData: any) => {
    if (!formData.configName) formWarning('configName', '配置名称不能为空');
    if (!formData.supplier) formWarning('supplier', '供应商不能为空');
    if (!formData.apiUrl) formWarning('apiUrl', 'API地址不能为空');
    if (!formData.apiMethod) formWarning('apiMethod', 'API方法不能为空');
  };

  return {
    validateChannelConfig,
    validateApiConfig,
    validateFormData
  };
}
