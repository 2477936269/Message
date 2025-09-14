import React from 'react';
import { Modal, Descriptions, Tag, Space, Card } from 'antd';
import { VariableLibrary } from '../../../service/variableLibraryService';

interface VariableDetailModalProps {
  visible: boolean;
  variable: VariableLibrary | null;
  onCancel: () => void;
}

const VariableDetailModal: React.FC<VariableDetailModalProps> = ({
  visible,
  variable,
  onCancel
}) => {
  if (!variable) return null;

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
    <Modal
      title="变量详情"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
      style={{ backgroundColor: '#fff' }}
      styles={{ body: { backgroundColor: '#fff' } }}
    >
      <div style={{ color: '#000' }}>
                  <Card
            style={{ backgroundColor: '#fff', border: '1px solid #d9d9d9', marginBottom: 16 }}
            headStyle={{ backgroundColor: '#fff', color: '#000', borderBottom: '1px solid #d9d9d9' }}
            styles={{body: { backgroundColor: '#fff' }}}
          >
                      <Descriptions
              column={1}
              bordered
              size="small"
              style={{ backgroundColor: '#fff' }}
              labelStyle={{
                backgroundColor: '#fff',
                color: '#000',
                borderColor: '#d9d9d9',
                width: '120px'
              }}
              contentStyle={{
                backgroundColor: '#fff',
                color: '#000',
                borderColor: '#d9d9d9'
              }}
            >
            <Descriptions.Item label="变量名">
              <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#1890ff' }}>
                {variable.variable_name}
              </span>
            </Descriptions.Item>

            <Descriptions.Item label="描述">
              {variable.description || '暂无描述'}
            </Descriptions.Item>

            <Descriptions.Item label="数据类型">
              <Tag color={getDataTypeColor(variable.data_type)}>
                {variable.data_type}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item label="分类">
              <Tag color="geekblue">{variable.category}</Tag>
            </Descriptions.Item>

            <Descriptions.Item label="系统变量">
              <Tag color={variable.is_system ? 'red' : 'default'}>
                {variable.is_system ? '是' : '否'}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item label="使用次数">
              <Tag color={variable.occurrence_count > 10 ? 'red' : variable.occurrence_count > 5 ? 'orange' : 'green'}>
                {variable.occurrence_count}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item label="示例值">
              <span style={{
                fontFamily: 'monospace',
                backgroundColor: '#f5f5f5',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                {variable.example_value || '无'}
              </span>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card
          title="来源字段"
          size="small"
          style={{ backgroundColor: '#fff', border: '1px solid #d9d9d9', marginBottom: 16 }}
          headStyle={{ backgroundColor: '#fff', color: '#000', borderBottom: '1px solid #d9d9d9' }}
          styles={{body: { backgroundColor: '#fff' }}}
        >
          <Space wrap>
            {variable.source_fields.map((field: string, index: number) => (
              <Tag
                key={index}
                color="blue"
                style={{ fontFamily: 'monospace', fontSize: '12px' }}
              >
                {field}
              </Tag>
            ))}
          </Space>
        </Card>

        <Card
          title="关联消息类型"
          size="small"
          style={{ backgroundColor: '#fff', border: '1px solid #d9d9d9' }}
          headStyle={{ backgroundColor: '#fff', color: '#000', borderBottom: '1px solid #d9d9d9' }}
          styles={{body: { backgroundColor: '#fff' }}}
        >
          {variable.related_types.length > 0 ? (
            <Space wrap>
              {variable.related_types.map((type: string, index: number) => (
                <Tag key={index} color="lime" style={{ fontSize: '12px' }}>
                  {type}
                </Tag>
              ))}
            </Space>
          ) : (
            <span style={{ color: '#999', fontSize: '12px' }}>暂无关联类型</span>
          )}
        </Card>
      </div>
    </Modal>
  );
};

export default VariableDetailModal;
