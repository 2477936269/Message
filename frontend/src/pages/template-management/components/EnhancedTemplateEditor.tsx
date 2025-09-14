import { message } from '../../../utils/message';
import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Input, Select, Button, Space, Tabs, Tag, Modal, Row, Col } from 'antd';
import { PlusOutlined, CodeOutlined, EyeOutlined, SettingOutlined } from '@ant-design/icons';
import MonacoEditor from 'react-monaco-editor';
import VariableLibraryPanel from './VariableLibraryPanel';
import VariableDetailModal from './VariableDetailModal';
import { VariableLibrary } from '../../../service/variableLibraryService';

const { TextArea } = Input;
const { Option } = Select;


interface EnhancedTemplateEditorProps {
  value?: any;
  onChange?: (value: any) => void;
}

const EnhancedTemplateEditor: React.FC<EnhancedTemplateEditorProps> = ({
  value = {},
  onChange
}) => {
  const [activeTab, setActiveTab] = useState('json');
  const [jsonContent, setJsonContent] = useState('');
  const [previewData, setPreviewData] = useState<any>({});
  const [selectedVariable, setSelectedVariable] = useState<VariableLibrary | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const editorRef = useRef<any>(null);

  // 默认模板结构
  const defaultTemplate = {
    templateId: 'TPL001',
    name: '通用通知模板',
    type: 'multi',
    description: '支持订单、会员、活动等多类型消息',
    version: '1.0',
    status: 'enabled',
    channels: {
      sms: {
        content: '{{prefix}} {{userName}}，您的{{messageType}}：{{content}}。{{suffix}}'
      },
      wechat: {
        title: '{{messageType}}通知',
        content: '<p>{{userName}}您好：</p><p>{{content}}</p><p>{{extraInfo}}</p>'
      }
    },
    variableMapping: {
      'username|user_name|nickname': 'userName',
      'msg_content|content|info': 'content',
      'type|msg_type': 'messageType'
    },
    defaultValues: {
      prefix: '【系统通知】',
      suffix: '如有疑问请联系客服'
    }
  };

  useEffect(() => {
    // 初始化JSON内容
    if (Object.keys(value).length === 0) {
      setJsonContent(JSON.stringify(defaultTemplate, null, 2));
    } else {
      setJsonContent(JSON.stringify(value, null, 2));
    }
  }, [value, defaultTemplate]);

  // 添加编辑器初始化检查
  useEffect(() => {
    if (editorRef.current) {
      console.log('编辑器已准备就绪');
    }
  }, []);

  // 组件卸载时清理编辑器引用
  useEffect(() => {
    return () => {
      if (editorRef.current) {
        console.log('清理编辑器引用');
        editorRef.current = null;
      }
    };
  }, []);

  // 处理JSON内容变化
  const handleJsonChange = (newValue: string) => {
    setJsonContent(newValue);
    try {
      const parsed = JSON.parse(newValue);
      onChange?.(parsed);
    } catch (error) {
      // JSON格式错误时不触发onChange
    }
  };

  // 插入变量到编辑器
  const handleVariableInsert = (variableName: string) => {
    // 检查编辑器是否已经初始化
    if (!editorRef.current) {
      message.warning('编辑器未准备好，请稍后再试');
      return;
    }

    // 检查编辑器方法是否存在
    if (typeof editorRef.current.getPosition !== 'function') {
      message.warning('编辑器方法不可用，请刷新页面重试');
      return;
    }

    try {
      const editor = editorRef.current;
      const position = editor.getPosition();

      if (!position) {
        message.warning('无法获取光标位置，请先点击编辑器');
        return;
      }

      const variableText = `{{${variableName}}}`;

      editor.executeEdits('', [{
        range: {
          startLineNumber: position.lineNumber,
          startColumn: position.column,
          endLineNumber: position.lineNumber,
          endColumn: position.column
        },
        text: variableText
      }]);

      message.success(`变量 ${variableName} 已插入到编辑器`);
    } catch (error) {
      console.error('插入变量失败:', error);
      message.error('插入变量失败，请重试');
    }
  };

  // 处理变量选择（显示详情）
  const handleVariableSelect = (variable: VariableLibrary) => {
    setSelectedVariable(variable);
    setDetailModalVisible(true);
  };

  // 验证JSON格式
  const validateJson = () => {
    try {
      JSON.parse(jsonContent);
      message.success('JSON格式正确');
      return true;
    } catch (error: any) {
      message.error(`JSON格式错误: ${error.message}`);
      return false;
    }
  };

  // 格式化JSON
  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonContent(formatted);
      message.success('JSON格式化完成');
    } catch (error: any) {
      message.error(`JSON格式错误: ${error.message}`);
    }
  };

  // 预览模板
  const previewTemplate = () => {
    try {
      const template = JSON.parse(jsonContent);
      setPreviewData(template);
      setActiveTab('preview');
    } catch (error: any) {
      message.error(`JSON格式错误: ${error.message}`);
    }
  };

  // 渲染预览内容
  const renderPreview = () => {
    if (!previewData.channels) return <div>无预览数据</div>;

    return (
      <div style={{ color: '#000' }}>
        <h3>模板预览</h3>
        {Object.entries(previewData.channels).map(([channel, content]: [string, any]) => (
                      <Card
              key={channel}
              title={`${channel.toUpperCase()} 渠道`}
              style={{ marginBottom: 16, backgroundColor: '#fff', borderColor: '#d9d9d9' }}
              headStyle={{ backgroundColor: '#fff', color: '#000', borderBottom: '1px solid #d9d9d9' }}
              styles={{body: { backgroundColor: '#fff' }}}
            >
            {typeof content === 'string' ? (
              <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                {content}
              </div>
            ) : (
              <div>
                {Object.entries(content).map(([key, value]: [string, any]) => (
                  <div key={key} style={{ marginBottom: 8 }}>
                    <strong>{key}:</strong>
                    <div style={{
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'monospace',
                      backgroundColor: '#f5f5f5',
                      padding: 8,
                      borderRadius: 4,
                      marginTop: 4
                    }}>
                      {String(value)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div style={{ backgroundColor: '#fff', padding: '16px' }}>
      <Row gutter={16} style={{ height: '600px' }}>
        {/* 左侧：变量库面板 */}
        <Col span={6}>
          <VariableLibraryPanel
            onVariableSelect={handleVariableSelect}
            onVariableInsert={handleVariableInsert}
          />
        </Col>

        {/* 右侧：编辑器区域 */}
        <Col span={18}>
          <Card
            title="增强模板编辑器"
            style={{ backgroundColor: '#fff', border: '1px solid #d9d9d9', height: '100%' }}
            headStyle={{ backgroundColor: '#fff', color: '#000', borderBottom: '1px solid #d9d9d9' }}
            styles={{body: { backgroundColor: '#fff', height: 'calc(100% - 57px)', padding: '8px' }}}
            extra={
              <Space>
                <Button
                  icon={<CodeOutlined />}
                  onClick={validateJson}
                  size="small"
                  style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                >
                  验证JSON
                </Button>
                <Button
                  icon={<CodeOutlined />}
                  onClick={formatJson}
                  size="small"
                  style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                >
                  格式化
                </Button>
                <Button
                  icon={<EyeOutlined />}
                  onClick={previewTemplate}
                  size="small"
                  style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                >
                  预览
                </Button>
              </Space>
            }
          >
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              style={{ backgroundColor: '#fff', height: '100%' }}
              tabBarStyle={{ backgroundColor: '#fff', color: '#000' }}
             items={[
  {
    key: 'json',
    label: 'JSON编辑器',
    children: (
      <div style={{
        height: '100%',
        border: '1px solid #d9d9d9',
        borderRadius: '4px',
        backgroundColor: '#ffffff'
      }}>
        <MonacoEditor
          language="json"
          theme="vs-light"
          value={jsonContent}
          onChange={handleJsonChange}
          height="500px"
          options={{
            selectOnLineNumbers: true,
            roundedSelection: false,
            readOnly: false,
            cursorStyle: 'line',
            automaticLayout: true,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineNumbers: 'on',
            wordWrap: 'on',
            renderWhitespace: 'selection',
            tabSize: 2,
            insertSpaces: true,
            contextmenu: true,
            quickSuggestions: false
          }}
          editorDidMount={(editor: any) => {
            console.log('Monaco编辑器已挂载:', editor);
            editorRef.current = editor;
          }}
        />
      </div>
    ),
    style: { height: 'calc(100% - 46px)' }
  },
  {
    key: 'preview',
    label: '模板预览',
    children: renderPreview(),
    style: { height: 'calc(100% - 46px)', overflowY: 'auto' }
  },
  {
    key: 'mapping',
    label: '变量映射',
    children: (
      <div style={{ color: '#000' }}>
        <h3>变量映射配置</h3>
        <p>在JSON编辑器中配置 variableMapping 字段来定义字段映射规则</p>
        <div style={{
          backgroundColor: '#f5f5f5',
          padding: 16,
          borderRadius: 4,
          fontFamily: 'monospace'
        }}>
          <pre style={{ color: '#000', margin: 0 }}>
{`variableMapping: {
  'username|user_name|nickname': 'userName',
  'msg_content|content|info': 'content',
  'type|msg_type': 'messageType'
}`}
          </pre>
        </div>
      </div>
    ),
    style: { height: 'calc(100% - 46px)', overflowY: 'auto' }
  }
]} />
          </Card>
        </Col>
      </Row>

      {/* 变量详情弹窗 */}
      <VariableDetailModal
        visible={detailModalVisible}
        variable={selectedVariable}
        onCancel={() => setDetailModalVisible(false)}
      />
    </div>
  );
};

export default EnhancedTemplateEditor;
