import React from 'react';
import { Modal, Typography } from 'antd';

const { Paragraph } = Typography;

interface MessageDetailModalProps {
  visible: boolean;
  message: any | null;
  onCancel: () => void;
}

const MessageDetailModal: React.FC<MessageDetailModalProps> = ({
  visible,
  message,
  onCancel,
}) => {
  if (!message) return null;

  return (
    <Modal
      title="消息内容"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
      centered
    >
      <div style={{
        padding: '16px',
        backgroundColor: '#f5f5f5',
        borderRadius: '6px',
        minHeight: '200px',
        maxHeight: '400px',
        overflow: 'auto'
      }}>
        <Paragraph
          style={{
            margin: 0,
            fontSize: '14px',
            lineHeight: '1.6',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}
        >
          {message.content || '暂无内容'}
        </Paragraph>
      </div>
    </Modal>
  );
};

export default MessageDetailModal;
