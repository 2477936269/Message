/**
 * Mock数据服务
 * 提供所有前端需要的模拟数据和API接口
 */

// 模拟延迟
const mockDelay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

// 模拟用户数据
export const mockUsers = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@example.com',
    phone: '13800138000',
    name: '系统管理员',
    status: 'active',
    role: 'admin',
    avatar: '',
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: '2024-01-15T10:30:00Z',
    emailVerified: true,
    phoneVerified: true
  },
  {
    id: 2,
    username: 'user001',
    email: 'user001@example.com',
    phone: '13800138001',
    name: '张三',
    status: 'active',
    role: 'user',
    avatar: '',
    createdAt: '2024-01-02T00:00:00Z',
    lastLoginAt: '2024-01-15T09:15:00Z',
    emailVerified: true,
    phoneVerified: false
  },
  {
    id: 3,
    username: 'user002',
    email: 'user002@example.com',
    phone: '13800138002',
    name: '李四',
    status: 'inactive',
    role: 'user',
    avatar: '',
    createdAt: '2024-01-03T00:00:00Z',
    lastLoginAt: '2024-01-10T14:20:00Z',
    emailVerified: false,
    phoneVerified: true
  },
  {
    id: 4,
    username: 'manager001',
    email: 'manager001@example.com',
    phone: '13800138003',
    name: '王五',
    status: 'active',
    role: 'manager',
    avatar: '',
    createdAt: '2024-01-04T00:00:00Z',
    lastLoginAt: '2024-01-15T08:45:00Z',
    emailVerified: true,
    phoneVerified: true
  }
];

// 模拟角色数据
export const mockRoles = [
  {
    id: '1',
    name: 'admin',
    code: 'ADMIN',
    displayName: '系统管理员',
    description: '拥有系统所有权限',
    permissions: ['user:create', 'user:read', 'user:update', 'user:delete', 'role:create', 'role:read', 'role:update', 'role:delete'],
    userCount: 1,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'manager',
    code: 'MANAGER',
    displayName: '管理员',
    description: '拥有用户管理权限',
    permissions: ['user:read', 'user:update', 'role:read'],
    userCount: 1,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'user',
    code: 'USER',
    displayName: '普通用户',
    description: '基础用户权限',
    permissions: ['user:read'],
    userCount: 2,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'editor',
    code: 'EDITOR',
    displayName: '编辑者',
    description: '内容编辑权限',
    permissions: ['content:read', 'content:edit'],
    userCount: 0,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: 'viewer',
    code: 'VIEWER',
    displayName: '查看者',
    description: '只读权限',
    permissions: ['content:read'],
    userCount: 0,
    isActive: false,
    createdAt: '2024-01-01T00:00:00Z'
  }
];

// 模拟权限数据
export const mockPermissions = [
  {
    id: 1,
    name: 'user:create',
    displayName: '创建用户',
    description: '允许创建新用户',
    module: 'USER',
    action: 'create',
    code: 'user:create',
    type: 'FUNCTION',
    resource: 'user'
  },
  {
    id: 2,
    name: 'user:read',
    displayName: '查看用户',
    description: '允许查看用户信息',
    module: 'USER',
    action: 'read',
    code: 'user:read',
    type: 'FUNCTION',
    resource: 'user'
  },
  {
    id: 3,
    name: 'user:update',
    displayName: '更新用户',
    description: '允许更新用户信息',
    module: 'USER',
    action: 'update',
    code: 'user:update',
    type: 'FUNCTION',
    resource: 'user'
  },
  {
    id: 4,
    name: 'user:delete',
    displayName: '删除用户',
    description: '允许删除用户',
    module: 'USER',
    action: 'delete',
    code: 'user:delete',
    type: 'FUNCTION',
    resource: 'user'
  },
  {
    id: 5,
    name: 'role:create',
    displayName: '创建角色',
    description: '允许创建新角色',
    module: 'CORE',
    action: 'create',
    code: 'role:create',
    type: 'FUNCTION',
    resource: 'role'
  },
  {
    id: 6,
    name: 'role:read',
    displayName: '查看角色',
    description: '允许查看角色信息',
    module: 'CORE',
    action: 'read',
    code: 'role:read',
    type: 'FUNCTION',
    resource: 'role'
  },
  {
    id: 7,
    name: 'role:update',
    displayName: '更新角色',
    description: '允许更新角色信息',
    module: 'CORE',
    action: 'update',
    code: 'role:update',
    type: 'FUNCTION',
    resource: 'role'
  },
  {
    id: 8,
    name: 'role:delete',
    displayName: '删除角色',
    description: '允许删除角色',
    module: 'CORE',
    action: 'delete',
    code: 'role:delete',
    type: 'FUNCTION',
    resource: 'role'
  },
  {
    id: 9,
    name: 'permission:read',
    displayName: '查看权限',
    description: '允许查看权限信息',
    module: 'CORE',
    action: 'read',
    code: 'permission:read',
    type: 'FUNCTION',
    resource: 'permission'
  },
  {
    id: 10,
    name: 'system:config',
    displayName: '系统配置',
    description: '允许配置系统参数',
    module: 'CORE',
    action: 'config',
    code: 'system:config',
    type: 'SYSTEM',
    resource: 'system'
  },
  {
    id: 11,
    name: 'customer:read',
    displayName: '查看客户',
    description: '允许查看客户信息',
    module: 'CRM',
    action: 'read',
    code: 'customer:read',
    type: 'FUNCTION',
    resource: 'customer'
  },
  {
    id: 12,
    name: 'order:create',
    displayName: '创建订单',
    description: '允许创建新订单',
    module: 'OMS',
    action: 'create',
    code: 'order:create',
    type: 'FUNCTION',
    resource: 'order'
  }
];



// Mock API响应格式
interface MockResponse<T> {
  success: boolean;
  data: T;
  message: string;
  code: number;
}

interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
  };
  message: string;
  code: number;
}

// 创建成功响应
const createSuccessResponse = <T>(data: T, message: string = '操作成功'): MockResponse<T> => ({
  success: true,
  data,
  message,
  code: 200
});

// 创建分页响应
const createPaginatedResponse = <T>(
  items: T[],
  page: number = 1,
  pageSize: number = 10,
  message: string = '获取成功'
): PaginatedResponse<T> => ({
  success: true,
  data: {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    pageSize
  },
  message,
  code: 200
});

// 创建错误响应
const createErrorResponse = (message: string, code: number = 400): MockResponse<null> => ({
  success: false,
  data: null,
  message,
  code
});

// Mock服务类
export class MockService {
  // 用户相关API
  static async getUsers(params?: { page?: number; pageSize?: number; search?: string; status?: string }) {
    await mockDelay();

    let filteredUsers = [...mockUsers];

    // 搜索过滤
    if (params?.search) {
      const search = params.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user =>
        user.username.toLowerCase().includes(search) ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
      );
    }

    // 状态过滤
    if (params?.status) {
      filteredUsers = filteredUsers.filter(user => user.status === params.status);
    }

    return createPaginatedResponse(
      filteredUsers,
      params?.page || 1,
      params?.pageSize || 10,
      '获取用户列表成功'
    );
  }

  static async getUserById(id: number) {
    await mockDelay();
    const user = mockUsers.find(u => u.id === id);
    if (!user) {
      return createErrorResponse('用户不存在', 404);
    }
    return createSuccessResponse(user, '获取用户信息成功');
  }

  static async createUser(userData: Partial<typeof mockUsers[0]>) {
    await mockDelay();
    const newUser = {
      id: Math.max(...mockUsers.map(u => u.id)) + 1,
      username: userData.username || '',
      email: userData.email || '',
      phone: userData.phone || '',
      name: userData.name || '',
      status: userData.status || 'active',
      role: userData.role || 'user',
      avatar: '',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      emailVerified: false,
      phoneVerified: false,
      ...userData
    };
    mockUsers.push(newUser);
    return createSuccessResponse(newUser, '创建用户成功');
  }

  static async updateUser(id: number, userData: Partial<typeof mockUsers[0]>) {
    await mockDelay();
    const userIndex = mockUsers.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return createErrorResponse('用户不存在', 404);
    }
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...userData };
    return createSuccessResponse(mockUsers[userIndex], '更新用户成功');
  }

  static async deleteUser(id: number) {
    await mockDelay();
    const userIndex = mockUsers.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return createErrorResponse('用户不存在', 404);
    }
    mockUsers.splice(userIndex, 1);
    return createSuccessResponse(null, '删除用户成功');
  }

  // 角色相关API
  static async getRoles(params?: {
    page?: number;
    pageSize?: number;
    nameContains?: string;
    idContains?: string;
    status?: string;
  }) {
    await mockDelay();

    // 过滤角色数据
    let filteredRoles = [...mockRoles];

    // 按名称搜索
    if (params?.nameContains) {
      filteredRoles = filteredRoles.filter(role =>
        role.name.toLowerCase().includes(params.nameContains!.toLowerCase()) ||
        role.displayName.toLowerCase().includes(params.nameContains!.toLowerCase())
      );
    }

    // 按编码搜索
    if (params?.idContains) {
      filteredRoles = filteredRoles.filter(role =>
        role.id.toLowerCase().includes(params.idContains!.toLowerCase()) ||
        (role.code && role.code.toLowerCase().includes(params.idContains!.toLowerCase()))
      );
    }

    // 按状态过滤
    if (params?.status && params.status !== '') {
      filteredRoles = filteredRoles.filter(role => {
        if (params.status === 'active') {
          return role.isActive !== false; // 默认激活状态
        } else if (params.status === 'inactive') {
          return role.isActive === false;
        }
        return true;
      });
    }

    return createPaginatedResponse(
      filteredRoles,
      params?.page || 1,
      params?.pageSize || 10,
      '获取角色列表成功'
    );
  }

  static async getRoleById(id: string | number) {
    await mockDelay();
    const role = mockRoles.find(r => r.id === String(id));
    if (!role) {
      return createErrorResponse('角色不存在', 404);
    }
    return createSuccessResponse(role, '获取角色信息成功');
  }

  static async createRole(roleData: Partial<typeof mockRoles[0]>) {
    await mockDelay();
    const newRole = {
      id: String(Math.max(...mockRoles.map(r => parseInt(r.id))) + 1),
      name: roleData.name || '',
      code: roleData.code || '',
      displayName: roleData.displayName || '',
      description: roleData.description || '',
      permissions: roleData.permissions || [],
      userCount: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      ...roleData
    };
    mockRoles.push(newRole);
    return createSuccessResponse(newRole, '创建角色成功');
  }

  static async updateRole(id: string, roleData: any) {
    await mockDelay();
    const roleIndex = mockRoles.findIndex(r => r.id === id);
    if (roleIndex === -1) {
      return createErrorResponse('角色不存在', 404);
    }

    // 处理状态字段
    if (roleData.status) {
      // 将status转换为其他字段或直接使用
      roleData.isActive = roleData.status === 'active';
    }

    mockRoles[roleIndex] = { ...mockRoles[roleIndex], ...roleData };
    return createSuccessResponse(mockRoles[roleIndex], '更新角色成功');
  }

  static async deleteRole(id: string) {
    await mockDelay();
    const roleIndex = mockRoles.findIndex(r => r.id === id);
    if (roleIndex === -1) {
      return createErrorResponse('角色不存在', 404);
    }
    mockRoles.splice(roleIndex, 1);
    return createSuccessResponse(null, '删除角色成功');
  }

  // 权限相关API
  static async getPermissions(params?: {
    nameContains?: string;
    module?: string;
    system?: string;
    type?: string;
    resource?: string;
    action?: string;
    page?: number;
    pageSize?: number;
  }) {
    await mockDelay();

    // 过滤权限数据
    let filteredPermissions = [...mockPermissions];

    // 按名称搜索
    if (params?.nameContains) {
      filteredPermissions = filteredPermissions.filter(permission =>
        permission.name.toLowerCase().includes(params.nameContains!.toLowerCase()) ||
        permission.displayName.toLowerCase().includes(params.nameContains!.toLowerCase())
      );
    }

    // 按模块/系统搜索
    if (params?.module || params?.system) {
      const moduleValue = params.module || params.system || '';
      filteredPermissions = filteredPermissions.filter(permission =>
        permission.module.toLowerCase() === moduleValue.toLowerCase()
      );
    }

    // 按类型搜索
    if (params?.type) {
      filteredPermissions = filteredPermissions.filter(permission =>
        permission.type?.toLowerCase() === params.type!.toLowerCase()
      );
    }

    // 按资源搜索
    if (params?.resource) {
      filteredPermissions = filteredPermissions.filter(permission =>
        permission.resource?.toLowerCase() === params.resource!.toLowerCase()
      );
    }

    // 按操作搜索
    if (params?.action) {
      filteredPermissions = filteredPermissions.filter(permission =>
        permission.action.toLowerCase() === params.action!.toLowerCase()
      );
    }

    // 如果有分页参数，返回分页响应
    if (params?.page || params?.pageSize) {
      return createPaginatedResponse(
        filteredPermissions,
        params.page || 1,
        params.pageSize || 10,
        '获取权限列表成功'
      );
    }

    // 否则返回简单响应
    return createSuccessResponse(filteredPermissions, '获取权限列表成功');
  }

  static async createPermission(permissionData: any) {
    await mockDelay();

    const newPermission = {
      id: Math.max(...mockPermissions.map(p => p.id)) + 1,
      name: permissionData.name || '',
      displayName: permissionData.displayName || permissionData.name || '',
      description: permissionData.description || '',
      module: permissionData.module || '',
      action: permissionData.action || '',
      code: permissionData.code || '',
      type: permissionData.type || 'FUNCTION',
      resource: permissionData.resource || '',
      createdAt: new Date().toISOString(),
      ...permissionData
    };

    mockPermissions.push(newPermission);
    return createSuccessResponse(newPermission, '创建权限成功');
  }

  static async updatePermission(id: string, permissionData: any) {
    await mockDelay();

    const permissionIndex = mockPermissions.findIndex(p => p.id === parseInt(id));
    if (permissionIndex === -1) {
      return createErrorResponse('权限不存在', 404);
    }

    mockPermissions[permissionIndex] = {
      ...mockPermissions[permissionIndex],
      ...permissionData,
      id: parseInt(id) // 确保ID不变
    };

    return createSuccessResponse(mockPermissions[permissionIndex], '更新权限成功');
  }

  static async deletePermission(id: string) {
    await mockDelay();

    const permissionIndex = mockPermissions.findIndex(p => p.id === parseInt(id));
    if (permissionIndex === -1) {
      return createErrorResponse('权限不存在', 404);
    }

    mockPermissions.splice(permissionIndex, 1);
    return createSuccessResponse(null, '删除权限成功');
  }



  // 认证相关API
  static async login(credentials: { username?: string; email?: string; phone?: string; password: string }) {
    await mockDelay();

    // 验证必填字段
    if (!credentials.password) {
      return createErrorResponse('密码不能为空', 400);
    }

    // 查找用户
    let user = null;

    if (credentials.username) {
      // 用户名登录
      user = mockUsers.find(u => u.username === credentials.username);
    } else if (credentials.email) {
      // 邮箱登录
      user = mockUsers.find(u => u.email === credentials.email);
    } else if (credentials.phone) {
      // 手机号登录
      user = mockUsers.find(u => u.phone === credentials.phone);
    }

    // 检查用户是否存在
    if (!user) {
      return createErrorResponse('用户不存在', 401);
    }

    // 检查用户状态
    if (user.status !== 'active') {
      return createErrorResponse('用户账户已被禁用', 403);
    }

    // 模拟密码验证（在实际环境中应该使用加密验证）
    // 这里设置一些固定的测试密码
    const validPasswords = {
      'admin': 'admin123',
      'user001': 'user123',
      'user002': 'user123',
      'manager001': 'manager123'
    };

    const expectedPassword = validPasswords[user.username as keyof typeof validPasswords];

    if (credentials.password !== expectedPassword) {
      return createErrorResponse('密码错误', 401);
    }

    // 更新最后登录时间
    user.lastLoginAt = new Date().toISOString();

    const mockToken = 'mock-jwt-token-' + Date.now();

    return createSuccessResponse({
      token: mockToken,
      user: user,
      expiresIn: 86400 // 24小时
    }, '登录成功');
  }

  static async getCurrentUser() {
    await mockDelay();
    return createSuccessResponse(mockUsers[0], '获取当前用户信息成功');
  }

  static async logout() {
    await mockDelay();
    return createSuccessResponse(null, '退出登录成功');
  }

  // 仪表盘数据
  static async getDashboardStats() {
    await mockDelay();

    const stats = {
      totalUsers: mockUsers.length,
      activeUsers: mockUsers.filter(u => u.status === 'active').length,
      totalRoles: mockRoles.length,
      recentLogins: mockUsers
        .sort((a, b) => new Date(b.lastLoginAt).getTime() - new Date(a.lastLoginAt).getTime())
        .slice(0, 5),
      userGrowthData: [
        { date: '2024-01-01', count: 10 },
        { date: '2024-01-02', count: 12 },
        { date: '2024-01-03', count: 15 },
        { date: '2024-01-04', count: 18 },
        { date: '2024-01-05', count: 20 }
      ]
    };

    return createSuccessResponse(stats, '获取仪表盘数据成功');
  }
}

export default MockService;
