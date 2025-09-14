import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MessageLogsPage from './message-logs/index';

const MessageLogsRoute: React.FC = () => {
  return (
    <Routes>
      <Route path="/message-logs" element={<MessageLogsPage />} />
    </Routes>
  );
};

export default MessageLogsRoute;
