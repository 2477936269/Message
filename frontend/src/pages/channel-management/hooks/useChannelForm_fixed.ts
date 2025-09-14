import { message } from '../../../utils/message';
import { useState, useCallback } from 'react';
import ChannelService from '../../../service/channelService';
import { Channel, CreateChannelParams, UpdateChannelParams } from '../../../types/channel';

export const useChannelForm = (onSuccess: () => void) => {
  const [formVisible, setFormVisible] = useState(false);
  const [currentChannel, setCurrentChannel] = useState<Channel | null>(null);

  // 打开新建表单
  const handleAdd = useCallback(() => {
    setCurrentChannel(null);
    setFormVisible(false);
    setTimeout(() => {
      setFormVisible(true);
    }, 10);
  }, []);

  // 打开编辑表单
  const handleEdit = useCallback((record: Channel) => {
    setCurrentChannel(record);
    setFormVisible(true);
  }, []);

  // 关闭表单
  const handleCancel = useCallback(() => {
    setFormVisible(false);
  }, []);

  // 表单提交
  const handleSubmit = useCallback(async (values: any) => {
    try {
      console.log('表单提交值:', values);

      const submissionData = { ...values };

      // 验证必填字段
      if (!submissionData.name || submissionData.name.trim() === '') {
        message.error('请输入通道名称');
        return false;
      }

      if (!submissionData.type) {
        message.error('请选择通道类型');
        return false;
      }

      // 数据清理
      const cleanData = {
        ...submissionData,
        name: submissionData.name.trim(),
        config: (() => {
          if (typeof submissionData.config === 'string' && submissionData.config.trim()) {
            try {
              return JSON.parse(submissionData.config.trim());
            } catch (e) {
              message.error('配置信息格式错误，请检查JSON格式');
              return false;
            }
          }
          return submissionData.config || {};
        })()
      };

      // 如果config解析失败，返回false
      if (cleanData.config === false) {
        return false;
      }

      console.log('准备提交的数据:', cleanData);

      if (currentChannel) {
        // 更新通道
        console.log(`准备更新通道ID: ${currentChannel.id}`);
        const updateParams: UpdateChannelParams = {
          id: currentChannel.id,
          ...cleanData
        };
        await ChannelService.updateChannel(updateParams);
        message.success('更新成功');
      } else {
        // 创建通道
        console.log('准备创建新通道');
        const createParams: CreateChannelParams = {
          ...cleanData
        };
        await ChannelService.createChannel(createParams);
        message.success('创建成功');
      }

      onSuccess();
      setFormVisible(false);
      setCurrentChannel(null);
      return true;
    } catch (error: any) {
      console.error('操作失败，错误对象:', error);
      const errorMsg = error.response?.data?.message || error.message || '操作失败';
      message.error(`操作失败: ${errorMsg}`);
      setFormVisible(false);
      setCurrentChannel(null);
      return false;
    }
  }, [currentChannel, onSuccess]);

  return {
    formVisible,
    currentChannel,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  };
};

