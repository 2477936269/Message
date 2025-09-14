import React from 'react';
import { Button } from 'antd';
import MessageLogsPage from './index';

const TestMessageLogs: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>消息日志页面测试</h1>
      <MessageLogsPage />
    </div>
  );
};

export default TestMessageLogs;
