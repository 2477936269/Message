import { message } from '../../../utils/message';
import { useState, useCallback } from 'react';
import ChannelService from '../../../service/channelService';
import { Channel, CreateChannelParams, UpdateChannelParams } from '../../../types/channel';

export const useChannelForm = (onSuccess: () => void) => {
  const [formVisible, setFormVisible] = useState(false);
  const [currentChannel, setCurrentChannel] = useState<Channel | null>(null);

  const handleAdd = useCallback(() => {
    setCurrentChannel(null);
    setFormVisible(true);
  }, []);

  const handleEdit = useCallback((record: Channel) => {
    setCurrentChannel(record);
    setFormVisible(true);
  }, []);

  const handleCancel = useCallback(() => {
    setFormVisible(false);
  }, []);

  const handleSubmit = useCallback(async (values: any) => {
    try {
      if (!values.name || !values.type) {
        message.error('请填写必要信息');
        return false;
      }

      const cleanData = {
        name: values.name.trim(),
        type: values.type,
        vendor: values.vendor || 'default',
        config: values.config || {}
      };

      if (currentChannel) {
        await ChannelService.updateChannel({
          id: currentChannel.id,
          ...cleanData
        });
        message.success('更新成功');
      } else {
        await ChannelService.createChannel(cleanData);
        message.success('创建成功');
      }

      onSuccess();
      setFormVisible(false);
      setCurrentChannel(null);
      return true;
    } catch (error: any) {
      message.error(`操作失败: ${error.message || '未知错误'}`);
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

