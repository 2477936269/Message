import { message } from '../../../utils/message';
import { useState, useCallback } from 'react';
import { Rule } from '../config';
import RuleService, { CreateRuleParams, UpdateRuleParams } from '../../../service/ruleService';

export const useRuleForm = (onSuccess: () => void) => {
  const [formVisible, setFormVisible] = useState(false);
  const [currentRule, setCurrentRule] = useState<Rule | null>(null);

  // 打开新建表单
  const handleAdd = useCallback(() => {
    setCurrentRule(null);
    setFormVisible(false);
    setTimeout(() => {
      setFormVisible(true);
    }, 10);
  }, []);

  // 打开编辑表单
  const handleEdit = useCallback((record: Rule) => {
    setCurrentRule(record);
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
        message.error('请输入规则名称');
        return false;
      }

      if (!submissionData.messageTypes || submissionData.messageTypes.length === 0) {
        message.error('请选择至少一个消息类型');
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

      // 数据清理
      const cleanData = {
        ...submissionData,
        name: submissionData.name.trim(),
        description: submissionData.description ? submissionData.description.trim() : '',
        messageTypes: Array.isArray(submissionData.messageTypes) ? submissionData.messageTypes : [],
        channels: Array.isArray(submissionData.channels) ? submissionData.channels : [],
        conditions: submissionData.conditions || [],
        actions: submissionData.actions || [],
        isActive: submissionData.isActive !== undefined ? submissionData.isActive : true
      };

      console.log('准备提交的数据:', cleanData);

      if (currentRule) {
        // 更新规则
        console.log(`准备更新规则ID: ${currentRule.id}`);
        const updateParams: UpdateRuleParams = {
          id: currentRule.id,
          ...cleanData
        };
        await RuleService.updateRule(updateParams);
        message.success('更新成功');
      } else {
        // 创建规则
        console.log('准备创建新规则');
        const createParams: CreateRuleParams = {
          ...cleanData
        };
        await RuleService.createRule(createParams);
        message.success('创建成功');
      }

      onSuccess();
      setFormVisible(false);
      setCurrentRule(null);
      return true;
    } catch (error: any) {
      console.error('操作失败，错误对象:', error);
      const errorMsg = error.response?.data?.message || error.message || '操作失败';
      message.error(`操作失败: ${errorMsg}`);
      setFormVisible(false);
      setCurrentRule(null);
      return false;
    }
  }, [currentRule, onSuccess]);

  return {
    formVisible,
    currentRule,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  };
};
