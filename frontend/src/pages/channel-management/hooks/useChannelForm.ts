import { useState, useCallback } from 'react';
import { App } from 'antd';
import ChannelService from '../../../service/channelService';
import { Channel } from '../../../types/channel';
export const useChannelForm = (onSuccess: () => void) => {
  const { message } = App.useApp();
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
        return;
      }
      const cleanData = {
        name: values.name.trim(),
        type: values.type,
        vendor: values.vendor || 'default',
        hasCostTag: values.hasCostTag || false, // 添加hasCostTag字段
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

      // 触发通道数据变化事件，通知其他页面刷新
      window.dispatchEvent(new CustomEvent('channel-data-changed', {
        detail: { action: currentChannel ? 'update' : 'create', data: cleanData }
      }));

      onSuccess();
      setFormVisible(false);
      setCurrentChannel(null);
    } catch (error: any) {
      message.error(`操作失败: ${error.message || '未知错误'}`);
    }
  }, [currentChannel, onSuccess, message]);
  return {
    formVisible,
    currentChannel,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  };
};