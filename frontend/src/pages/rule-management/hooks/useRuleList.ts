import { message } from '../../../utils/message';
import { useState, useEffect, useCallback } from 'react';
import type { TablePaginationConfig } from 'antd/es/table';
import { Rule } from '../config';
import RuleService, { RuleQueryParams } from '../../../service/ruleService';

export const useRuleList = () => {
  const [data, setData] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<RuleQueryParams>({});
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // 获取规则列表
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 调用真实API
      const current = pagination.current || 1;
      const pageSize = pagination.pageSize || 10;

      const result = await RuleService.getRules({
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
      console.error('加载规则数据失败:', error);
      message.error('加载规则数据失败');
    } finally {
      setLoading(false);
    }
  }, [searchParams, pagination.current, pagination.pageSize]);

  // 初始加载和搜索条件变化时重新加载数据
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 处理搜索
  const handleSearch = useCallback((values: RuleQueryParams) => {
    // 处理搜索参数
    const processedValues = { ...values };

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
      if ((processedValues as Record<string, any>)[key] === '' || (processedValues as Record<string, any>)[key] === null || (processedValues as Record<string, any>)[key] === undefined) {
        delete (processedValues as Record<string, any>)[key];
      }
    });

    setPagination(prev => ({ ...prev, current: 1 }));
    setSearchParams(processedValues);
  }, []);

  // 处理分页变化
  const handlePaginationChange = useCallback((newPagination: TablePaginationConfig) => {
    setPagination(newPagination);
  }, []);

  // 删除规则
  const handleDelete = useCallback(async (record: Rule) => {
    try {
      await RuleService.deleteRule(record.id);
      message.success('规则删除成功');
      fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  }, [fetchData]);

  // 复制规则
  const handleCopy = useCallback(async (record: Rule) => {
    try {
      await RuleService.copyRule(record.id);
      message.success('规则复制成功');
      fetchData();
    } catch (error) {
      message.error('复制失败');
    }
  }, [fetchData]);

  // 切换规则状态
  const handleStatusToggle = useCallback(async (record: Rule, checked: boolean) => {
    try {
      await RuleService.toggleRuleStatus(record.id, checked);
      message.success(`规则已${checked ? '启用' : '禁用'}`);
      fetchData();
    } catch (error) {
      message.error('状态更新失败');
    }
  }, [fetchData]);

  return {
    data,
    loading,
    pagination,
    handleSearch,
    handlePaginationChange,
    handleDelete,
    handleCopy,
    handleStatusToggle,
    fetchData,
  };
};
