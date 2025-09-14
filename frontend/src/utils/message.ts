import { App } from 'antd';

// 获取App实例的message方法
let appMessage: any = null;

// 设置App实例
export const setAppMessage = (message: any) => {
  appMessage = message;
};

// 导出message方法
export const message = {
  success: (content: string) => {
    if (appMessage) {
      appMessage.success(content);
    } else {
      console.warn('App message not initialized, falling back to console.log');
      console.log('SUCCESS:', content);
    }
  },
  error: (content: string) => {
    if (appMessage) {
      appMessage.error(content);
    } else {
      console.warn('App message not initialized, falling back to console.log');
      console.error('ERROR:', content);
    }
  },
  warning: (content: string) => {
    if (appMessage) {
      appMessage.warning(content);
    } else {
      console.warn('App message not initialized, falling back to console.log');
      console.warn('WARNING:', content);
    }
  },
  info: (content: string) => {
    if (appMessage) {
      appMessage.info(content);
    } else {
      console.warn('App message not initialized, falling back to console.log');
      console.info('INFO:', content);
    }
  },
  loading: (content: string) => {
    if (appMessage) {
      return appMessage.loading(content);
    } else {
      console.warn('App message not initialized, falling back to console.log');
      console.log('LOADING:', content);
      return {
        destroy: () => console.log('Loading destroyed')
      };
    }
  }
};

