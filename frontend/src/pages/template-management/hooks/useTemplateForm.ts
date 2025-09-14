import { message } from '../../../utils/message';
import { useState, useCallback } from 'react';
import TemplateService, { MessageTemplate, CreateTemplateParams, UpdateTemplateParams } from '../../../service/templateService';

export const useTemplateForm = (refreshData: () => void) => {
  const [formVisible, setFormVisible] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<MessageTemplate | null>(null);

  // 新建模板
  const handleAdd = useCallback(() => {
    setCurrentTemplate(null);
    setFormVisible(true);
  }, []);

  // 编辑模板
  const handleEdit = useCallback((record: MessageTemplate) => {
    setCurrentTemplate(record);
    setFormVisible(true);
  }, []);

  // 取消操作
  const handleCancel = useCallback(() => {
    setFormVisible(false);
    setCurrentTemplate(null);
  }, []);

  // 提交表单
  const handleSubmit = useCallback(async (values: any) => {
    try {
      // 处理模板内容 - 根据模板类型创建对应的内容结构
      let templateContent: any = {};

      if (values.template_type === 'sms') {
        templateContent = {
          sms: values.template_content || ''
        };
      } else if (values.template_type === 'wechat' || values.template_type === 'wecom') {
        templateContent = {
          wechat: {
            title: values.template_title || '',
            content: values.template_content || '',
            url: values.template_url || ''
          }
        };
      } else if (values.template_type === 'dingtalk') {
        templateContent = {
          dingtalk: {
            title: values.template_title || '',
            content: values.template_content || '',
            url: values.template_url || ''
          }
        };
      } else {
        // 默认格式
        templateContent = {
          content: values.template_content || ''
        };
      }

      // 处理模板变量 - 从表单中提取变量信息
      const templateVariables = values.template_variables || [];

      const templateData = {
        template_name: values.template_name,
        template_type: values.template_type,
        applicable_scenario: values.applicable_scenario,
        template_content: templateContent,
        template_variables: templateVariables,
        template_status: values.template_status,
      };

      if (currentTemplate && currentTemplate.template_id) {
        // 更新模板
        const updateData: UpdateTemplateParams = {
          template_id: currentTemplate.template_id,
          ...templateData,
        };
        await TemplateService.updateTemplate(updateData);
        message.success('模板更新成功');
      } else {
        // 创建模板
        const createData: CreateTemplateParams = {
          ...templateData,
        };
        await TemplateService.createTemplate(createData);
        message.success('模板创建成功');
      }

      setFormVisible(false);
      setCurrentTemplate(null);
      refreshData();
      return true;
    } catch (error) {
      console.error('操作失败:', error);
      message.error('操作失败');
      return false;
    }
  }, [currentTemplate, refreshData]);

  return {
    formVisible,
    currentTemplate,
    handleAdd,
    handleEdit,
    handleCancel,
    handleSubmit,
  };
};
