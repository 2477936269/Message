import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Modal,
  message,
  Tooltip,
  Popconfirm,
  Badge,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  EyeOutlined,
  ExperimentOutlined,
  SearchOutlined,
  ReloadOutlined,
  HistoryOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import TemplateEditor from './TemplateEditor';
import TemplatePreview from './TemplatePreview';
import TemplateTest from './TemplateTest';
import TemplateStats from './TemplateStats';

const { Option } = Select;
const { Search } = Input;

interface TemplateListProps {
  onRefresh?: () => void;
}

const TemplateList: React.FC<TemplateListProps> = ({ onRefresh }) => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    templateType: '',
    templateStatus: '',
    scenario: '',
  });

  // 模态框状态
  const [editorVisible, setEditorVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [testVisible, setTestVisible] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<any>(null);

  // 加载模板列表
  const loadTemplates = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.current.toString(),
        pageSize: pagination.pageSize.toString(),
        ...searchParams,
      };

      const response = await fetch('/api/templates?' + new URLSearchParams(params));
      const result = await response.json();

      if (result.code === 200) {
        setTemplates(result.data.list);
        setPagination({
          ...pagination,
          total: result.data.pagination.total,
        });
      } else {
        message.error(result.message || '加载失败');
      }
    } catch (error) {
      console.error('加载模板列表失败:', error);
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, [pagination.current, pagination.pageSize, searchParams, loadTemplates]);

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchParams({ ...searchParams, keyword: value });
    setPagination({ ...pagination, current: 1 });
  };

  // 处理筛选
  const handleFilter = (field: string, value: string) => {
    setSearchParams({ ...searchParams, [field]: value });
    setPagination({ ...pagination, current: 1 });
  };

  // 处理分页
  const handleTableChange = (pagination: any) => {
    setPagination(pagination);
  };

  // 新建模板
  const handleAdd = () => {
    setCurrentTemplate(null);
    setEditorVisible(true);
  };

  // 编辑模板
  const handleEdit = (record: any) => {
    setCurrentTemplate(record);
    setEditorVisible(true);
  };

  // 复制模板
  const handleCopy = (record: any) => {
    const copyTemplate = {
      ...record,
      template_id: '',
      template_name: `${record.template_name}_副本`,
      template_status: 'draft',
    };
    setCurrentTemplate(copyTemplate);
    setEditorVisible(true);
  };

  // 删除模板
  const handleDelete = async (record: any) => {
    try {
      const response = await fetch(`/api/templates/${record.template_id}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (result.code === 200) {
        message.success('删除成功');
        loadTemplates();
      } else {
        message.error(result.message || '删除失败');
      }
    } catch (error) {
      console.error('删除模板失败:', error);
      message.error('删除失败');
    }
  };

  // 预览模板
  const handlePreview = (record: any) => {
    setCurrentTemplate(record);
    setPreviewVisible(true);
  };

  // 测试模板
  const handleTest = (record: any) => {
    setCurrentTemplate(record);
    setTestVisible(true);
  };

  // 查看统计
  const handleStats = (record: any) => {
    setCurrentTemplate(record);
    setStatsVisible(true);
  };

  // 保存模板
  const handleSave = async (templateData: any) => {
    try {
      const url = currentTemplate ? `/api/templates/${currentTemplate.template_id}` : '/api/templates';
      const method = currentTemplate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData),
      });

      const result = await response.json();

      if (result.code === 200) {
        message.success(currentTemplate ? '更新成功' : '创建成功');
        setEditorVisible(false);
        loadTemplates();
        onRefresh?.();
      } else {
        message.error(result.message || '保存失败');
      }
    } catch (error) {
      console.error('保存模板失败:', error);
      message.error('保存失败');
    }
  };

  // 获取模板类型名称
  const getTemplateTypeName = (type: string) => {
    const typeNames: Record<string, string> = {
      wechat: '微信',
      sms: '短信',
      wecom: '企业微信',
      dingtalk: '钉钉',
    };
    return typeNames[type] || type;
  };

  // 获取状态标签
  const getStatusTag = (status: string) => {
    const statusConfig: Record<string, { color: string; text: string }> = {
      enabled: { color: 'green', text: '启用' },
      disabled: { color: 'red', text: '禁用' },
      draft: { color: 'orange', text: '草稿' },
    };
    const config = statusConfig[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 表格列定义
  const columns = [
    {
      title: '模板名称',
      dataIndex: 'template_name',
      key: 'template_name',
      width: 200,
      render: (text: string, record: any) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.applicable_scenario}
          </div>
        </div>
      ),
    },
    {
      title: '模板类型',
      dataIndex: 'template_type',
      key: 'template_type',
      width: 120,
      render: (type: string) => (
        <Tag color="blue">{getTemplateTypeName(type)}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'template_status',
      key: 'template_status',
      width: 100,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (version: number) => (
        <Badge count={version} style={{ backgroundColor: '#52c41a' }} />
      ),
    },
    {
      title: '通道数量',
      dataIndex: 'channel_count',
      key: 'channel_count',
      width: 100,
      render: (count: number) => (
        <Statistic value={count} suffix="个" />
      ),
    },
    {
      title: '变量数量',
      dataIndex: 'variable_count',
      key: 'variable_count',
      width: 100,
      render: (count: number) => (
        <Statistic value={count} suffix="个" />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 180,
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Space size="small">
          <Tooltip title="预览">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handlePreview(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="复制">
            <Button
              type="link"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => handleCopy(record)}
            />
          </Tooltip>
          <Tooltip title="测试">
            <Button
              type="link"
              size="small"
              icon={<ExperimentOutlined />}
              onClick={() => handleTest(record)}
            />
          </Tooltip>
          <Tooltip title="统计">
            <Button
              type="link"
              size="small"
              icon={<BarChartOutlined />}
              onClick={() => handleStats(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确定要删除这个模板吗？"
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* 搜索和筛选 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Search
              placeholder="搜索模板名称"
              allowClear
              onSearch={handleSearch}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="模板类型"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilter('templateType', value)}
            >
              <Option value="wechat">微信</Option>
              <Option value="sms">短信</Option>
              <Option value="wecom">企业微信</Option>
              <Option value="dingtalk">钉钉</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="模板状态"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilter('templateStatus', value)}
            >
              <Option value="enabled">启用</Option>
              <Option value="disabled">禁用</Option>
              <Option value="draft">草稿</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="适用场景"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilter('scenario', value)}
            >
              <Option value="订单通知">订单通知</Option>
              <Option value="验证码发送">验证码发送</Option>
              <Option value="活动推广">活动推广</Option>
              <Option value="系统告警">系统告警</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
              >
                新建模板
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadTemplates}
              >
                刷新
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 模板列表 */}
      <Card title="模板列表">
        <Table
          columns={columns}
          dataSource={templates}
          rowKey="template_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 条/共 ${total} 条`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 模板编辑器 */}
      <TemplateEditor
        visible={editorVisible}
        template={currentTemplate}
        onCancel={() => setEditorVisible(false)}
        onSave={handleSave}
      />

      {/* 模板预览 */}
      <TemplatePreview
        visible={previewVisible}
        template={currentTemplate}
        onCancel={() => setPreviewVisible(false)}
      />

      {/* 模板测试 */}
      <TemplateTest
        visible={testVisible}
        template={currentTemplate}
        onCancel={() => setTestVisible(false)}
      />

      {/* 模板统计 */}
      <TemplateStats
        visible={statsVisible}
        template={currentTemplate}
        onCancel={() => setStatsVisible(false)}
      />
    </div>
  );
};

export default TemplateList;

