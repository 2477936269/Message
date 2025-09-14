import React, { useState, useEffect, useCallback } from 'react';
import { Card, Input, Select, Tag, Space, Button, Tooltip, Divider, App } from 'antd';
import { PlusOutlined, InfoCircleOutlined } from '@ant-design/icons';
import VariableLibraryService from '../../../service/variableLibraryService';
import { VariableLibrary } from '../../../service/variableLibraryService';

const { Search } = Input;
const { Option } = Select;

interface VariableLibraryPanelProps {
  onVariableSelect: (variable: VariableLibrary) => void;
  onVariableInsert: (variableName: string) => void;
}

const VariableLibraryPanel: React.FC<VariableLibraryPanelProps> = ({
  onVariableSelect,
  onVariableInsert
}) => {
  const { message } = App.useApp();
  const [variables, setVariables] = useState<VariableLibrary[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    related_types: [] as string[]
  });

  // 获取变量列表
  const fetchVariables = useCallback(async () => {
    setLoading(true);
    try {
      const data = await VariableLibraryService.getVariables(filters);
      console.log('变量库数据:', data); // 添加调试日志
      setVariables(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('获取变量列表失败:', error);
      message.error(`获取变量列表失败: ${error.message}`);
      setVariables([]);
    } finally {
      setLoading(false);
    }
  }, [filters, message]);

  useEffect(() => {
    fetchVariables();
  }, [fetchVariables]);

  // 处理变量选择
  const handleVariableSelect = (variable: VariableLibrary) => {
    onVariableSelect(variable);
  };

  // 处理变量插入
  const handleVariableInsert = (variable: VariableLibrary) => {
    onVariableInsert(variable.variable_name);
    // 移除重复的消息提示，因为EnhancedTemplateEditor中已经有提示了
  };

  // 获取数据类型颜色
  const getDataTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      string: 'green',
      number: 'orange',
      boolean: 'purple',
      date: 'cyan',
      array: 'magenta',
      object: 'red'
    };
    return colorMap[type] || 'default';
  };

  return (
    <Card
      title={
        <Space>
          <span>变量库</span>
          <Tooltip title="点击变量可查看详情，点击插入按钮可将变量添加到模板中">
            <InfoCircleOutlined style={{ color: '#1890ff' }} />
          </Tooltip>
        </Space>
      }
      size="small"
      style={{
        backgroundColor: '#fff',
        border: '1px solid #d9d9d9',
        height: '100%'
      }}
      headStyle={{
        backgroundColor: '#fff',
        color: '#000',
        borderBottom: '1px solid #d9d9d9',
        padding: '8px 12px'
      }}
      styles={{
        body: {
          backgroundColor: '#fff',
          padding: '8px',
          height: 'calc(100% - 40px)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      {/* 搜索和筛选 */}
      <div style={{ marginBottom: 12 }}>
        <Search
          placeholder="搜索变量"
          allowClear
          size="small"
          onSearch={(value) => setFilters(prev => ({ ...prev, search: value }))}
          style={{ marginBottom: 8 }}
        />

        <Select
          placeholder="分类筛选"
          allowClear
          size="small"
          style={{ width: '100%', marginBottom: 8 }}
          onChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
        >
          <Option value="system">系统基础变量</Option>
          <Option value="user">用户相关变量</Option>
          <Option value="order">订单相关变量</Option>
          <Option value="custom">自定义变量</Option>
          <Option value="uncategorized">未分类变量</Option>
        </Select>

        <Select
          placeholder="关联类型"
          allowClear
          mode="multiple"
          size="small"
          style={{ width: '100%' }}
          onChange={(value) => setFilters(prev => ({ ...prev, related_types: value }))}
        >
          <Option value="订单消息">订单消息</Option>
          <Option value="会员消息">会员消息</Option>
          <Option value="系统通知">系统通知</Option>
          <Option value="营销消息">营销消息</Option>
        </Select>
      </div>

      <Divider style={{ margin: '8px 0', borderColor: '#d9d9d9' }} />

      {/* 变量列表 */}
              <div style={{
          flex: 1,
          overflowY: 'auto',
          backgroundColor: '#fff'
        }}>
        {variables.map((variable) => (
          <div
            key={variable.variable_id}
            style={{
              padding: '8px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              marginBottom: '8px',
              cursor: 'pointer',
              backgroundColor: '#fff',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f5f5f5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fff';
            }}
            onClick={() => handleVariableSelect(variable)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <div style={{ flex: 1 }}>
                <Space align="center" style={{ marginBottom: 4 }}>
                  <Tag
                    color="blue"
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      margin: 0
                    }}
                  >
                    {variable.variable_name}
                  </Tag>
                  <Tag
                    color={getDataTypeColor(variable.data_type)}
                    style={{ fontSize: '10px', margin: 0 }}
                  >
                    {variable.data_type}
                  </Tag>
                  <Tag
                    color="geekblue"
                    style={{ fontSize: '10px', margin: 0 }}
                  >
                    {variable.category}
                  </Tag>
                </Space>

                                 {variable.description && (
                   <div style={{
                     fontSize: '11px',
                     color: '#666',
                     marginBottom: 4,
                     lineHeight: '1.3'
                   }}>
                     {variable.description}
                   </div>
                 )}

                 <div style={{ fontSize: '10px', color: '#999' }}>
                   来源: {variable.source_fields.slice(0, 2).join(', ')}
                   {variable.source_fields.length > 2 && ` +${variable.source_fields.length - 2}`}
                 </div>
              </div>

              <Button
                type="primary"
                size="small"
                icon={<PlusOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  handleVariableInsert(variable);
                }}
                style={{
                  backgroundColor: '#52c41a',
                  borderColor: '#52c41a',
                  fontSize: '10px',
                  padding: '0 6px',
                  height: '20px'
                }}
              >
                插入
              </Button>
            </div>
          </div>
        ))}

                 {variables.length === 0 && !loading && (
           <div style={{
             textAlign: 'center',
             color: '#999',
             padding: '20px',
             fontSize: '12px'
           }}>
             暂无变量数据
           </div>
         )}

         {loading && (
           <div style={{
             textAlign: 'center',
             color: '#999',
             padding: '20px',
             fontSize: '12px'
           }}>
             加载中...
           </div>
         )}
      </div>
    </Card>
  );
};

export default VariableLibraryPanel;
