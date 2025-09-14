import { message } from '../utils/message';
import { useState, useEffect, useCallback } from 'react';
import type { TablePaginationConfig } from 'antd/es/table';

// 通用服务接口
interface GenericService<T, Q> {
  getList: (params: Q) => Promise<{ list: T[]; pagination: { total: number } }>;
  deleteItem: (id: string) => Promise<void>;
  [key: string]: any;
}

// 配置接口
interface GenericListConfig<T, Q> {
  service: GenericService<T, Q>;
  defaultPageSize?: number;
  searchParamProcessor?: (values: any) => Q;
  customActions?: {
    [key: string]: (record: T, refresh: () => void) => Promise<void>;
  };
  successMessages?: {
    delete?: string;
    load?: string;
  };
  errorMessages?: {
    delete?: string;
    load?: string;
  };
}

// 返回的Hook接口
interface UseGenericListReturn<T, Q> {
  data: T[];
  loading: boolean;
  pagination: TablePaginationConfig;
  searchParams: Q;
  handleSearch: (values: any) => void;
  handlePaginationChange: (pagination: TablePaginationConfig) => void;
  handleDelete: (record: T & { id: string }) => Promise<void>;
  customActions: (record: T) => { [key: string]: () => Promise<void> };
  fetchData: () => Promise<void>;
  setSearchParams: (params: Q) => void;
}

export const useGenericList = <T, Q>(config: GenericListConfig<T, Q>): UseGenericListReturn<T, Q> => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<Q>({} as Q);
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: config.defaultPageSize || 10,
    total: 0,
  });

  // 获取数据
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const current = pagination.current || 1;
      const pageSize = pagination.pageSize || 10;

      const result = await config.service.getList({
        pageNum: current,
        pageSize: pageSize,
        ...searchParams
      } as Q);

      setData(result.list);
      setPagination(prev => ({
        ...prev,
        total: result.pagination.total,
      }));
    } catch (error) {
      console.error('加载数据失败:', error);
      message.error(config.errorMessages?.load || '加载数据失败');
    } finally {
      setLoading(false);
    }
  }, [searchParams, config.service, config.errorMessages, pagination.current, pagination.pageSize]);

  // 初始加载和搜索条件变化时重新加载数据
  useEffect(() => {
    fetchData();
  }, [searchParams, fetchData]);

  // 处理搜索
  const handleSearch = useCallback((values: any) => {
    const processedValues = config.searchParamProcessor
      ? config.searchParamProcessor(values)
      : values;

    setPagination(prev => ({ ...prev, current: 1 }));
    setSearchParams(processedValues);
  }, [config.searchParamProcessor, setPagination, setSearchParams]);

  // 处理分页变化
  const handlePaginationChange = useCallback((newPagination: TablePaginationConfig) => {
    setPagination(newPagination);
    // 分页变化时重新获取数据
    setTimeout(() => {
      fetchData();
    }, 0);
  }, [fetchData]);

  // 处理删除
  const handleDelete = useCallback(async (record: T & { id: string }) => {
    try {
      await config.service.deleteItem(record.id);
      message.success(config.successMessages?.delete || '删除成功');
      fetchData();
    } catch (error) {
      message.error(config.errorMessages?.delete || '删除失败');
    }
  }, [config.service, config.successMessages, config.errorMessages, fetchData]);

  // 自定义操作
  const customActions = useCallback((record: T) => {
    const actions: { [key: string]: () => Promise<void> } = {};

    Object.keys(config.customActions || {}).forEach(key => {
      actions[key] = () => config.customActions![key](record, fetchData);
    });

    return actions;
  }, [config.customActions, fetchData, config]);

  return {
    data,
    loading,
    pagination,
    searchParams,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    customActions,
    fetchData,
    setSearchParams,
  };
};
