import { message } from '../../../utils/message';
import { useState, useEffect, useCallback } from 'react';
import type { TablePaginationConfig } from 'antd/es/table';
import ChannelService from '../../../service/channelService';
import { Channel, ChannelQueryParams } from '../../../types/channel';

export const useChannelList = () => {
  const [data, setData] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<ChannelQueryParams>({});
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // 获取通道列表
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 调用真实API
      const current = pagination.current || 1;
      const pageSize = pagination.pageSize || 10;

      const result = await ChannelService.getChannels({
        pageNum: current,
        pageSize: pageSize,
        ...searchParams
      });

      setData(result.list);
      setPagination(prev => ({
        ...prev,
        total: result.pagination.total,
      }));
    } catch (error) {
      console.error('加载通道数据失败:', error);
      message.error('加载通道数据失败');
    } finally {
      setLoading(false);
    }
  }, [searchParams, pagination.current, pagination.pageSize]);

  // 初始加载和搜索条件变化时重新加载数据
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 处理搜索
  const handleSearch = useCallback((values: ChannelQueryParams) => {
    // 处理搜索参数
    const processedValues = { ...values } as Record<string, any>;

    // 处理日期范围参数
    if (values.dateRange && Array.isArray(values.dateRange) && values.dateRange.length === 2) {
      // 确保日期对象有效
      if (values.dateRange[0] && values.dateRange[1]) {
        processedValues.startTime = values.dateRange[0].format('YYYY-MM-DD');
        processedValues.endTime = values.dateRange[1].format('YYYY-MM-DD');
      }
      delete processedValues.dateRange;
    }

    // 清理空值
    Object.keys(processedValues).forEach(key => {
      if (processedValues[key] === '' || processedValues[key] === null || processedValues[key] === undefined) {
        delete processedValues[key];
      }
    });

    setPagination(prev => ({ ...prev, current: 1 }));
    setSearchParams(processedValues as ChannelQueryParams);
  }, []);

  // 处理分页变化
  const handlePaginationChange = useCallback((newPagination: TablePaginationConfig) => {
    setPagination(newPagination);
  }, []);

  // 删除通道
  const handleDelete = useCallback(async (record: Channel) => {
    try {
      await ChannelService.deleteChannel(record.id);
      message.success('通道删除成功');
      fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  }, [fetchData]);

  // 测试通道
  const handleTest = useCallback(async (record: Channel) => {
    const hide = message.loading('正在测试通道连接...');
    try {
      const result = await ChannelService.testChannel(record.id);
      hide();
      message.success(`通道测试成功，响应时间: ${result.responseTime}ms`);
    } catch (error) {
      hide();
      message.error('通道测试失败');
    }
  }, []);

  return {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    handleTest,
    fetchData,
  };
};
