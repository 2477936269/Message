import { message } from '../../utils/message';
import React, { useState } from 'react';
import { GenericManagementPage } from '../../components/GenericManagementPage';
import { useGenericList } from '../../hooks/useGenericList';
import { useTemplateForm } from './hooks/useTemplateForm';
import { templateConfig, templateSearchParamProcessor, templateCustomActions } from './config';
import TemplateService, { MessageTemplate, TemplateQueryParams } from '../../service/templateService';

// 自定义组件
import TemplateTestModal from './components/TemplateTestModal';
import EnhancedTemplateForm from './components/EnhancedTemplateForm';
import EnhancedTemplateTestModal from './components/EnhancedTemplateTestModal';
import TemplatePreviewModal from './components/TemplatePreviewModal';

// 扩展Window接口以支持自定义事件
declare global {
  interface WindowEventMap {
    'template-preview': CustomEvent<MessageTemplate>;
    'template-edit': CustomEvent<MessageTemplate>;
    'template-copy': CustomEvent<MessageTemplate>;
    'template-test': CustomEvent<MessageTemplate>;
    'template-delete': CustomEvent<MessageTemplate>;
  }
}

// 创建TemplateService适配器以匹配GenericService接口
const templateServiceAdapter = {
  getList: async (params: TemplateQueryParams) => {
    const result = await TemplateService.getTemplates(params);
    return {
      list: result.list,
      pagination: { total: result.pagination.total }
    };
  },
  deleteItem: async (id: string) => {
    await TemplateService.deleteTemplate(id);
  }
};

const TemplateManagement: React.FC = () => {
  // 自定义模态框状态
  const [testVisible, setTestVisible] = useState(false);
  const [enhancedTestVisible, setEnhancedTestVisible] = useState(false);
  const [enhancedFormVisible, setEnhancedFormVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<MessageTemplate | null>(null);

  // 使用通用列表Hook
  const listHook = useGenericList<MessageTemplate, TemplateQueryParams>({
    service: templateServiceAdapter,
    defaultPageSize: 10,
    searchParamProcessor: templateSearchParamProcessor,
    customActions: templateCustomActions,
    successMessages: {
      delete: '模板删除成功',
      load: '模板数据加载成功'
    },
    errorMessages: {
      delete: '模板删除失败',
      load: '模板数据加载失败'
    }
  });

  // 使用表单Hook
  const formHook = useTemplateForm(listHook.fetchData);

  // 处理增强表单
  const handleEnhancedFormSubmit = async (values: MessageTemplate): Promise<void> => {
    try {
      await formHook.handleSubmit(values);
      setEnhancedFormVisible(false);
    } catch (error) {
      // 错误处理已在formHook中完成
    }
  };

  // 自定义操作处理函数
  const handlePreview = (record: MessageTemplate) => {
    setCurrentTemplate(record);
    setPreviewVisible(true);
  };

  const handleTest = (record: MessageTemplate) => {
    setCurrentTemplate(record);
    setTestVisible(true);
  };

  // 移除未使用的handleEnhancedTest函数



  // 监听自定义事件
  React.useEffect(() => {
    const handleTemplatePreview = (event: CustomEvent<MessageTemplate>) => {
      handlePreview(event.detail);
    };

    const handleTemplateEdit = (event: CustomEvent<MessageTemplate>) => {
      setCurrentTemplate(event.detail);
      setEnhancedFormVisible(true);
    };

    const handleTemplateCopy = (event: CustomEvent<MessageTemplate>) => {
      // 复制模板逻辑
      message.info(`复制模板: ${event.detail.template_name}`);
    };

    const handleTemplateTest = (event: CustomEvent<MessageTemplate>) => {
      handleTest(event.detail);
    };

    const handleTemplateDelete = (event: CustomEvent<MessageTemplate>) => {
      // 将template_id映射为id以匹配GenericManagementPage的接口
      const recordWithId = { ...event.detail, id: event.detail.template_id };
      listHook.handleDelete(recordWithId);
    };

    // 添加事件监听器
    window.addEventListener('template-preview', handleTemplatePreview);
    window.addEventListener('template-edit', handleTemplateEdit);
    window.addEventListener('template-copy', handleTemplateCopy);
    window.addEventListener('template-test', handleTemplateTest);
    window.addEventListener('template-delete', handleTemplateDelete);

    // 清理事件监听器
    return () => {
      window.removeEventListener('template-preview', handleTemplatePreview);
      window.removeEventListener('template-edit', handleTemplateEdit);
      window.removeEventListener('template-copy', handleTemplateCopy);
      window.removeEventListener('template-test', handleTemplateTest);
      window.removeEventListener('template-delete', handleTemplateDelete);
    };
  }, [formHook, listHook]);

  // 包装handleSubmit以返回void
  const handleSubmitWrapper = async (values: MessageTemplate): Promise<void> => {
    await formHook.handleSubmit(values);
  };

  // 自定义组件
  const customComponents = {
    TemplateTestModal: () => (
      <TemplateTestModal
        visible={testVisible}
        template={currentTemplate}
        onCancel={() => setTestVisible(false)}
        onTest={() => {
          setTestVisible(false);
          message.success('模板测试成功');
        }}
      />
    ),
    EnhancedTemplateTestModal: () => (
      <EnhancedTemplateTestModal
        visible={enhancedTestVisible}
        template={currentTemplate}
        onCancel={() => setEnhancedTestVisible(false)}
        onTest={() => {
          setEnhancedTestVisible(false);
          message.success('增强模板测试成功');
        }}
      />
    ),
    EnhancedTemplateForm: () => (
      <EnhancedTemplateForm
        visible={enhancedFormVisible}
        template={currentTemplate}
        onCancel={() => setEnhancedFormVisible(false)}
        onSubmit={handleEnhancedFormSubmit}
      />
    ),
    TemplatePreviewModal: () => (
      <TemplatePreviewModal
        visible={previewVisible}
        template={currentTemplate}
        onCancel={() => setPreviewVisible(false)}
      />
    ),
  };

  return (
    <GenericManagementPage
      title="模板"
      searchConfig={templateConfig.search}
      tableConfig={templateConfig.table}
      formConfig={templateConfig.form}
      listHook={listHook}
      formHook={{
        formVisible: formHook.formVisible,
        currentItem: formHook.currentTemplate,
        handleAdd: () => {
          setCurrentTemplate(null);
          setEnhancedFormVisible(true);
        },
        handleEdit: (record: MessageTemplate) => {
          setCurrentTemplate(record);
          setEnhancedFormVisible(true);
        },
        handleCancel: () => setEnhancedFormVisible(false),
        handleSubmit: handleSubmitWrapper,
      }}
      customComponents={customComponents}
    />
  );
};

export default TemplateManagement;
