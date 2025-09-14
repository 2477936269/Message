import { App } from 'antd';

// 获取App组件的message实例
const { message } = App.useApp();

// 导出message方法
export const showMessage = {
  success: (content: string) => message.success(content),
  error: (content: string) => message.error(content),
  warning: (content: string) => message.warning(content),
  info: (content: string) => message.info(content),
  loading: (content: string) => message.loading(content),
};

export default showMessage;


