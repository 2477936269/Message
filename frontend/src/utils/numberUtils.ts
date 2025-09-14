/**
 * 数字格式化工具
 */

/**
 * 格式化金额，保留2位小数
 * @param amount 金额
 * @param currency 货币符号，默认为空
 * @returns 格式化后的金额字符串
 */
export const formatCurrency = (amount: number, currency: string = ''): string => {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return `${currency}0.00`;
  }

  // 使用toFixed(2)确保保留2位小数，然后转换为数字再格式化
  const fixedAmount = Number(amount.toFixed(2));
  return `${currency}${fixedAmount.toFixed(2)}`;
};

/**
 * 格式化百分比
 * @param value 百分比值
 * @param decimals 小数位数，默认为1
 * @returns 格式化后的百分比字符串
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0%';
  }

  return `${value.toFixed(decimals)}%`;
};

/**
 * 格式化数字，添加千分位分隔符
 * @param num 数字
 * @returns 格式化后的数字字符串
 */
export const formatNumber = (num: number): string => {
  if (typeof num !== 'number' || isNaN(num)) {
    return '0';
  }

  return num.toLocaleString('zh-CN');
};

/**
 * 修复浮点数精度问题
 * @param num 数字
 * @param precision 精度，默认为2
 * @returns 修复后的数字
 */
export const fixFloatPrecision = (num: number, precision: number = 2): number => {
  if (typeof num !== 'number' || isNaN(num)) {
    return 0;
  }

  return Number(num.toFixed(precision));
};
