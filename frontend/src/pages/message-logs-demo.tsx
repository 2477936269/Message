import React from 'react';
import MessageLogsPage from './message-logs/index';

const MessageLogsDemo: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ color: '#1890ff', marginBottom: '20px' }}>消息日志页面演示</h1>
      <MessageLogsPage />
    </div>
  );
};

export default MessageLogsDemo;
