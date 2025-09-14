import { ColumnType } from 'antd/es/table';
import { Tag, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';

export interface UserData {
  id: string;
  username: string;
  phone: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  roles?: string[]; // 用户角色信息
}

/**
 * 获取表格列配置
 */
export const getTableColumnsConfig = (handlers: {
  onEdit: (user: UserData) => void;
  onDelete: (user: UserData) => void;
}): ColumnType<UserData>[] => [
  {
    title: '管理员名',
    dataIndex: 'username',
    key: 'username',
    width: 120,
  },
  {
    title: '手机号',
    dataIndex: 'phone',
    key: 'phone',
    width: 140,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (status: string) => {
      const color = status === 'active' ? 'green' : 'default';
      const text = status === 'active' ? '活跃' : '禁用';
      return <Tag color={color}>{text}</Tag>;
    },
  },
  {
    title: '权限',
    dataIndex: 'roles',
    key: 'roles',
    width: 150,
    render: (roles: string[]) => {
      if (!roles || roles.length === 0) {
        return <Tag color="default">无权限</Tag>;
      }

      return (
        <Space size="small">
          {roles.map((role, index) => {
            let color = 'default';
            let text = role;

            // 根据角色设置不同的颜色
            if (role.toLowerCase().includes('admin')) {
              color = 'red';
              text = '管理员';
            } else if (role.toLowerCase().includes('manager')) {
              color = 'orange';
              text = '管理员';
            } else if (role.toLowerCase().includes('user')) {
              color = 'blue';
              text = '普通用户';
            }

            return <Tag key={index} color={color}>{text}</Tag>;
          })}
        </Space>
      );
    },
  },
  {
    title: '创建时间',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 180,
    render: (date: string) => new Date(date).toLocaleString(),
  },
  {
    title: '更新时间',
    dataIndex: 'updatedAt',
    key: 'updatedAt',
    width: 180,
    render: (date: string) => new Date(date).toLocaleString(),
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
    render: (_, record) => (
      <Space size="small">
        <EditOutlined
          style={{ color: '#1890ff', cursor: 'pointer' }}
          onClick={() => handlers.onEdit(record)}
        />
        <DeleteOutlined
          style={{ color: '#ff4d4f', cursor: 'pointer' }}
          onClick={() => handlers.onDelete(record)}
        />
      </Space>
    ),
  },
];
