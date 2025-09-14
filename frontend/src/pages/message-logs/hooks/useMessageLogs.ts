import { useState, useEffect, useCallback } from 'react';
import messageLogsService, {
  RealTimeStats,
  ChannelPerformance,
  VendorAnalysis,
  QueueStatus,
  FailureAnalysis,
  IntelligentRecommendations,
  MessageLogsResponse
} from '../../../service/messageLogsService';
import websocketService from '../../../service/websocketService';

export interface LogFilters {
  dateRange: [string | undefined, string | undefined] | null;
  channelType: string;
  status: string;
  priority: string;
  vendor: string;
  searchText: string;
}

export interface LogData {
  realTimeStats: RealTimeStats | null;
  channelPerformance: ChannelPerformance[];
  vendorAnalysis: VendorAnalysis[];
  queueStatus: QueueStatus[];
  failureAnalysis: FailureAnalysis | null;
  intelligentRecommendations: IntelligentRecommendations | null;
  messageLogs: MessageLogsResponse | null;
}

export const useMessageLogs = () => {
  const [logData, setLogData] = useState<LogData>({
    realTimeStats: null,
    channelPerformance: [],
    vendorAnalysis: [],
    queueStatus: [],
    failureAnalysis: null,
    intelligentRecommendations: null,
    messageLogs: null
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<LogFilters>({
    dateRange: null,
    channelType: 'all',
    status: 'all',
    priority: 'all',
    vendor: 'all',
    searchText: ''
  });

  // 获取实时统计数据
  const fetchRealTimeStats = useCallback(async () => {
    try {
      const response = await messageLogsService.getRealTimeStats();
      if (response.success) {
        setLogData(prev => ({ ...prev, realTimeStats: response.data }));
      }
    } catch (err) {
      console.error('获取实时统计数据失败:', err);
      setError('获取实时统计数据失败');
    }
  }, []);

  // 获取通道性能数据
  const fetchChannelPerformance = useCallback(async () => {
    try {
      const response = await messageLogsService.getChannelPerformance();
      if (response.success) {
        setLogData(prev => ({ ...prev, channelPerformance: response.data }));
      }
    } catch (err) {
      console.error('获取通道性能数据失败:', err);
      setError('获取通道性能数据失败');
    }
  }, []);

  // 获取供应商分析数据
  const fetchVendorAnalysis = useCallback(async () => {
    try {
      const response = await messageLogsService.getVendorCostAnalysis();
      if (response.success) {
        setLogData(prev => ({ ...prev, vendorAnalysis: response.data }));
      }
    } catch (err) {
      console.error('获取供应商分析数据失败:', err);
      setError('获取供应商分析数据失败');
    }
  }, []);

  // 获取队列状态数据
  const fetchQueueStatus = useCallback(async () => {
    try {
      const response = await messageLogsService.getQueueStatus();
      if (response.success) {
        setLogData(prev => ({ ...prev, queueStatus: response.data }));
      }
    } catch (err) {
      console.error('获取队列状态数据失败:', err);
      setError('获取队列状态数据失败');
    }
  }, []);

  // 获取失败分析数据
  const fetchFailureAnalysis = useCallback(async () => {
    try {
      const response = await messageLogsService.getFailureAnalysis();
      if (response.success) {
        setLogData(prev => ({ ...prev, failureAnalysis: response.data }));
      }
    } catch (err) {
      console.error('获取失败分析数据失败:', err);
      setError('获取失败分析数据失败');
    }
  }, []);

  // 获取智能推荐数据
  const fetchIntelligentRecommendations = useCallback(async () => {
    try {
      const response = await messageLogsService.getIntelligentRecommendations();
      if (response.success) {
        setLogData(prev => ({ ...prev, intelligentRecommendations: response.data }));
      }
    } catch (err) {
      console.error('获取智能推荐数据失败:', err);
      setError('获取智能推荐数据失败');
    }
  }, []);

  // 获取消息日志列表
  const fetchMessageLogs = useCallback(async (page = 1, pageSize = 20) => {
    try {
      const params: any = {
        page,
        pageSize
      };

      if (filters.status !== 'all') {
        params.status = filters.status;
      }
      if (filters.channelType !== 'all') {
        params.channelType = filters.channelType;
      }
      if (filters.vendor !== 'all') {
        params.vendor = filters.vendor;
      }
      if (filters.dateRange && filters.dateRange[0] && filters.dateRange[1]) {
        params.startDate = filters.dateRange[0];
        params.endDate = filters.dateRange[1];
      }

      const response = await messageLogsService.getMessageLogs(params);
      if (response.success) {
        setLogData(prev => ({ ...prev, messageLogs: response.data }));
      }
    } catch (err) {
      console.error('获取消息日志失败:', err);
      setError('获取消息日志失败');
    }
  }, [filters]);

  // 获取所有数据
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchRealTimeStats(),
        fetchChannelPerformance(),
        fetchVendorAnalysis(),
        fetchQueueStatus(),
        fetchFailureAnalysis(),
        fetchIntelligentRecommendations(),
        fetchMessageLogs()
      ]);
    } catch (err) {
      console.error('获取数据失败:', err);
      setError('获取数据失败');
    } finally {
      setLoading(false);
    }
  }, [fetchRealTimeStats, fetchChannelPerformance, fetchVendorAnalysis, fetchQueueStatus, fetchFailureAnalysis, fetchIntelligentRecommendations, fetchMessageLogs]);

  // 更新筛选条件
  const updateFilters = useCallback((newFilters: Partial<LogFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // 应用筛选条件
  const applyFilters = useCallback(() => {
    fetchMessageLogs();
  }, [fetchMessageLogs]);

  // 重置筛选条件
  const resetFilters = useCallback(() => {
    setFilters({
      dateRange: null,
      channelType: 'all',
      status: 'all',
      priority: 'all',
      vendor: 'all',
      searchText: ''
    });
  }, []);

  // 导出日志
  const exportLogs = useCallback(async () => {
    try {
      const params: any = {};

      if (filters.status !== 'all') {
        params.status = filters.status;
      }
      if (filters.channelType !== 'all') {
        params.channelType = filters.channelType;
      }
      if (filters.vendor !== 'all') {
        params.vendor = filters.vendor;
      }
      if (filters.dateRange && filters.dateRange[0] && filters.dateRange[1]) {
        params.startDate = filters.dateRange[0];
        params.endDate = filters.dateRange[1];
      }

      const blob = await messageLogsService.exportLogs(params);

      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `message-logs-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('导出日志失败:', err);
      setError('导出日志失败');
    }
  }, [filters]);

  // 初始化数据
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // 设置WebSocket实时数据更新
  useEffect(() => {
    // 连接WebSocket
    websocketService.connect();

    // 订阅实时数据更新
    websocketService.subscribe('realtime-update', (data) => {
      if (data.realTimeStats) {
        setLogData(prev => ({ ...prev, realTimeStats: data.realTimeStats }));
      }
      if (data.queueStatus) {
        setLogData(prev => ({ ...prev, queueStatus: data.queueStatus }));
      }
    });

    // 订阅新消息日志
    websocketService.subscribe('new-message-log', (logData) => {
      // 可以在这里处理新消息日志，比如添加到列表顶部
      console.log('收到新消息日志:', logData);
    });

    // 订阅消息状态更新
    websocketService.subscribe('message-status-update', (updateData) => {
      console.log('消息状态更新:', updateData);
      // 可以在这里更新特定消息的状态
    });

    // 订阅队列状态变化
    websocketService.subscribe('queue-status-change', (changeData) => {
      console.log('队列状态变化:', changeData);
      // 可以在这里更新队列状态
    });

    // 清理函数
    return () => {
      websocketService.unsubscribe('realtime-update');
      websocketService.unsubscribe('new-message-log');
      websocketService.unsubscribe('message-status-update');
      websocketService.unsubscribe('queue-status-change');
    };
  }, []);

  return {
    logData,
    loading,
    error,
    filters,
    updateFilters,
    applyFilters,
    resetFilters,
    exportLogs,
    fetchMessageLogs,
    refreshData: fetchAllData
  };
};
