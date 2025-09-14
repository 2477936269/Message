import { message } from '../../../utils/message';
import { useState, useCallback } from 'react';
import { Message } from '../config';
import MessageService, { CreateMessageParams, UpdateMessageParams } from '../../../service/messageService';
import dayjs from 'dayjs';

export const useMessageForm = (onSuccess: () => void) => {
  const [formVisible, setFormVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState<Message | null>(null);

  // 打开新建表单
  const handleAdd = useCallback(() => {
    setCurrentMessage(null);
    setFormVisible(true);
  }, []);

  // 打开编辑表单
  const handleEdit = useCallback((record: Message) => {
    // 处理时间字段的转换
    const processedRecord: any = { ...record };

    if (record.sendTime && record.sendType === 'scheduled') {
      processedRecord.sendTime = dayjs(record.sendTime);
    }

    if (record.customTimeRange && record.sendType === 'custom') {
      processedRecord.customTimeRange = [
        dayjs(record.customTimeRange.startTime),
        dayjs(record.customTimeRange.endTime)
      ];
    }

    setCurrentMessage(processedRecord);
    setFormVisible(true);
  }, []);

  // 关闭表单
  const handleCancel = useCallback(() => {
    setFormVisible(false);
    setCurrentMessage(null); // 清空当前消息
    // 重置表单状态
  }, []);

  // 表单提交
  const handleSubmit = useCallback(async (values: any) => {
    try {
      console.log('表单提交值:', values);

      const submissionData = { ...values };

      // 验证必填字段
      if (!submissionData.title || submissionData.title.trim() === '') {
        message.error('请输入消息标题');
        return false;
      }

      if (!submissionData.content || submissionData.content.trim() === '') {
        message.error('请输入消息内容');
        return false;
      }

      if (!submissionData.messageType) {
        message.error('请选择消息类型');
        return false;
      }

      if (!submissionData.priority) {
        message.error('请选择优先级');
        return false;
      }

      if (!submissionData.channels || submissionData.channels.length === 0) {
        message.error('请选择至少一个发送通道');
        return false;
      }

      if (!submissionData.targetAudience || submissionData.targetAudience.length === 0) {
        message.error('请选择目标受众');
        return false;
      }

      // 处理时间相关字段
      let sendTime = null;
      let customTimeRange = null;

      if (submissionData.sendType === 'scheduled' && submissionData.sendTime) {
        sendTime = submissionData.sendTime.format ? submissionData.sendTime.format('YYYY-MM-DD HH:mm:ss') : submissionData.sendTime;
      } else if (submissionData.sendType === 'custom' && submissionData.customTimeRange) {
        customTimeRange = {
          startTime: submissionData.customTimeRange[0]?.format ? submissionData.customTimeRange[0].format('YYYY-MM-DD HH:mm:ss') : submissionData.customTimeRange[0],
          endTime: submissionData.customTimeRange[1]?.format ? submissionData.customTimeRange[1].format('YYYY-MM-DD HH:mm:ss') : submissionData.customTimeRange[1],
        };
      }

      // 数据转换和清理
      const cleanData = {
        ...submissionData,
        title: submissionData.title.trim(),
        content: submissionData.content.trim(),
        channels: Array.isArray(submissionData.channels) ? submissionData.channels : [],
        targetAudience: Array.isArray(submissionData.targetAudience) ? submissionData.targetAudience : [],
        sendTime,
        customTimeRange,
      };

      console.log('准备提交的数据:', cleanData);

      if (currentMessage) {
        // 更新消息
        console.log(`准备更新消息ID: ${currentMessage.id}`);
        const updateParams: UpdateMessageParams = {
          id: currentMessage.id,
          ...cleanData
        };
        await MessageService.updateMessage(updateParams);
        message.success('更新成功');
      } else {
        // 创建消息
        console.log('准备创建新消息');
        const createParams: CreateMessageParams = {
          ...cleanData
        };
        await MessageService.createMessage(createParams);
        message.success('创建成功');
      }

      onSuccess();
      setFormVisible(false); // 确保表单关闭
      setCurrentMessage(null); // 清空当前消息
      return true;
    } catch (error: any) {
      console.error('操作失败，错误对象:', error);
      const errorMsg = error.response?.data?.message || error.message || '操作失败';
      message.error(`操作失败: ${errorMsg}`);
      setFormVisible(false); // 错误时也关闭表单
      setCurrentMessage(null); // 清空当前消息
      return false;
    }
  }, [currentMessage, onSuccess]);

  return {
    formVisible,
    currentMessage,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  };
};
