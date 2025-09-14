// 警告信息预处理函数数组
const preWarningFns: Array<(message: string, type: string) => string> = [];

/**
 * 添加警告信息预处理函数
 * @param fn 预处理函数
 */
export function addWarningFn(fn: (message: string, type: string) => string) {
  preWarningFns.push(fn);
}

/**
 * 显示警告信息
 * @param valid 是否有效
 * @param message 警告消息
 */
export function warning(valid: boolean, message: string): void {
  if (process.env.NODE_ENV !== 'production' && !valid && console !== undefined) {
    const finalMessage = preWarningFns.reduce((msg, preMessageFn) => {
      return preMessageFn(msg ?? '', 'warning');
    }, message);

    if (finalMessage) {
      console.error(`Warning: ${finalMessage}`);
    }
  }
}

/**
 * 显示错误信息
 * @param valid 是否有效
 * @param message 错误消息
 */
export function error(valid: boolean, message: string): void {
  if (process.env.NODE_ENV !== 'production' && !valid && console !== undefined) {
    const finalMessage = preWarningFns.reduce((msg, preMessageFn) => {
      return preMessageFn(msg ?? '', 'error');
    }, message);

    if (finalMessage) {
      console.error(`Error: ${finalMessage}`);
    }
  }
}

/**
 * 显示信息提示
 * @param valid 是否有效
 * @param message 信息消息
 */
export function info(valid: boolean, message: string): void {
  if (process.env.NODE_ENV !== 'production' && !valid && console !== undefined) {
    const finalMessage = preWarningFns.reduce((msg, preMessageFn) => {
      return preMessageFn(msg ?? '', 'info');
    }, message);

    if (finalMessage) {
      console.info(`Info: ${finalMessage}`);
    }
  }
}

/**
 * 开发环境调试信息
 * @param message 调试消息
 * @param data 调试数据
 */
export function debug(message: string, data?: any): void {
  if (process.env.NODE_ENV !== 'production' && console !== undefined) {
    if (data !== undefined) {
      console.log(`Debug: ${message}`, data);
    } else {
      console.log(`Debug: ${message}`);
    }
  }
}

/**
 * 性能警告
 * @param condition 条件
 * @param message 警告消息
 */
export function performanceWarning(condition: boolean, message: string): void {
  if (process.env.NODE_ENV !== 'production' && !condition && console !== undefined) {
    const finalMessage = preWarningFns.reduce((msg, preMessageFn) => {
      return preMessageFn(msg ?? '', 'performance');
    }, message);

    if (finalMessage) {
      console.warn(`Performance Warning: ${finalMessage}`);
    }
  }
}

/**
 * 组件生命周期警告
 * @param componentName 组件名称
 * @param message 警告消息
 */
export function componentWarning(componentName: string, message: string): void {
  warning(false, `[${componentName}] ${message}`);
}

/**
 * API调用警告
 * @param apiName API名称
 * @param message 警告消息
 */
export function apiWarning(apiName: string, message: string): void {
  warning(false, `[API: ${apiName}] ${message}`);
}

/**
 * 表单验证警告
 * @param fieldName 字段名称
 * @param message 警告消息
 */
export function formWarning(fieldName: string, message: string): void {
  warning(false, `[Form: ${fieldName}] ${message}`);
}
