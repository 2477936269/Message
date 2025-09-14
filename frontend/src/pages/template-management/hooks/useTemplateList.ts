import { message } from '../../../utils/message';
import { useState, useEffect, useCallback } from 'react';
import type { TablePaginationConfig } from 'antd/es/table';
import TemplateService, { MessageTemplate, TemplateQueryParams } from '../../../service/templateService';

export const useTemplateList = () => {
  const [data, setData] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<TemplateQueryParams>({});
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // 获取模板列表
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 调用真实API
      const current = pagination.current || 1;
      const pageSize = pagination.pageSize || 10;

      const result = await TemplateService.getTemplates({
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
      console.error('加载模板数据失败:', error);
      message.error('加载模板数据失败');
    } finally {
      setLoading(false);
    }
  }, [searchParams, pagination.current, pagination.pageSize]);

  // 初始加载和搜索条件变化时重新加载数据
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 处理搜索
  const handleSearch = useCallback((values: TemplateQueryParams) => {
    // 清理空值
    const processedValues = { ...values } as Record<string, any>;
    Object.keys(processedValues).forEach(key => {
      if (processedValues[key] === '' || processedValues[key] === null || processedValues[key] === undefined) {
        delete processedValues[key];
      }
    });

    setPagination(prev => ({ ...prev, current: 1 }));
    setSearchParams(processedValues);
  }, []);

  // 处理分页变化
  const handlePaginationChange = useCallback((newPagination: TablePaginationConfig) => {
    setPagination(newPagination);
  }, []);

  // 删除模板
  const handleDelete = useCallback(async (record: MessageTemplate) => {
    try {
      await TemplateService.deleteTemplate(record.template_id);
      message.success('模板删除成功');
      fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  }, [fetchData]);

  return {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    fetchData,
  };
};
