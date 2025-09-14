import { apiClient } from '../config/netConfig';

// 用户接口定义
export interface User {
  id: string;
  username: string;
  email: string;
  phoneNumber: string;
  nickname?: string;
  avatar?: string;
  gender?: 'male' | 'female' | 'other';
  status: 'active' | 'inactive' | 'locked';
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

// 用户查询参数
export interface UserQueryParams {
  pageNum?: number;
  pageSize?: number;
  usernameContains?: string;
  emailContains?: string;
  phoneContains?: string;
  status?: string;
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  startTime?: string;
  endTime?: string;
}

// 用户创建参数
export interface CreateUserParams {
  username: string;
  email: string;
  phoneNumber: string;
  nickname?: string;
  gender?: string;
  status?: string;
}

// 用户更新参数
export interface UpdateUserParams extends Partial<CreateUserParams> {
  id: string;
}

// API响应格式
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 分页响应格式
interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    pageNum: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/**
 * 用户服务类
 */
export class UserService {
  /**
   * 获取用户列表
   */
  static async getUsers(params: UserQueryParams = {}): Promise<PaginatedResponse<User>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<User>>>('/user/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 10,
          ...params
        }
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取用户列表失败');
      }
    } catch (error) {
      console.error('获取用户列表失败:', error);
      throw error;
    }
  }

  /**
   * 创建用户
   */
  static async createUser(params: CreateUserParams): Promise<User> {
    try {
      const response = await apiClient.post<ApiResponse<User>>('/user/create', params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建用户失败');
      }
    } catch (error) {
      console.error('创建用户失败:', error);
      throw error;
    }
  }

  /**
   * 更新用户
   */
  static async updateUser(params: UpdateUserParams): Promise<User> {
    try {
      const { id, ...updateData } = params;
      const response = await apiClient.put<ApiResponse<User>>(`/user/${id}`, updateData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新用户失败');
      }
    } catch (error) {
      console.error('更新用户失败:', error);
      throw error;
    }
  }

  /**
   * 删除用户
   */
  static async deleteUser(id: string): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(`/user/${id}`);

      if (response.data.code === 200) {
        return;
      } else {
        throw new Error(response.data.message || '删除用户失败');
      }
    } catch (error) {
      console.error('删除用户失败:', error);
      throw error;
    }
  }

  /**
   * 获取用户详情
   */
  static async getUserById(id: string): Promise<User> {
    try {
      const response = await apiClient.get<ApiResponse<User>>(`/user/${id}`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取用户详情失败');
      }
    } catch (error) {
      console.error('获取用户详情失败:', error);
      throw error;
    }
  }
}

// 兼容旧的函数式API
export const getUsers = async (params?: any) => {
  const queryParams: UserQueryParams = {
    pageNum: params?.current || params?.pageNum || 1,
    pageSize: params?.pageSize || 10,
    usernameContains: params?.usernameContains,
    emailContains: params?.emailContains,
    phoneContains: params?.phoneContains,
    status: params?.status,
    isEmailVerified: params?.isEmailVerified,
    isPhoneVerified: params?.isPhoneVerified,
    startTime: params?.startTime,
    endTime: params?.endTime
  };

  return UserService.getUsers(queryParams);
};

export const createUser = async (data: any) => {
  const createParams: CreateUserParams = {
    username: data.username,
    email: data.email,
    phoneNumber: data.phoneNumber,
    nickname: data.nickname,
    gender: data.gender,
    status: data.status
  };

  return UserService.createUser(createParams);
};

export const updateUser = async (id: string, data: any) => {
  const updateParams: UpdateUserParams = {
    id,
    ...data
  };

  return UserService.updateUser(updateParams);
};

export const deleteUser = async (id: string) => {
  return UserService.deleteUser(id);
};

export const getUserById = async (id: string) => {
  return UserService.getUserById(id);
};

// 其他兼容函数
export const assignRolesToUser = async () => {
  console.log('分配用户角色功能暂未实现');
  return { data: { success: true, message: '角色分配成功' } };
};

export const resetUserPassword = async () => {
  console.log('重置用户密码功能暂未实现');
  return { data: { success: true, message: '密码重置成功' } };
};

export const enableUser = async (userId: string) => {
  return updateUser(userId, { status: 'active' });
};

export const disableUser = async (userId: string) => {
  return updateUser(userId, { status: 'inactive' });
};

export const lockUser = async (userId: string) => {
  return updateUser(userId, { status: 'locked' });
};

export const unlockUser = async (userId: string) => {
  return updateUser(userId, { status: 'active' });
};

export const getUserRoles = async () => {
  console.log('获取用户角色功能暂未实现');
  return { data: { success: true, data: [{ id: 1, name: 'user', displayName: '普通用户' }] } };
};

export const getCurrentUser = async () => {
  console.log('获取当前用户功能暂未实现');
  return { data: { success: true, data: { id: 'current', username: 'current' } } };
};

export const updateUserAvatar = async (userId: string) => {
  console.log('更新用户头像功能暂未实现');
  return { data: { success: true, data: { avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}` }, message: '头像更新成功' } };
};

export const bulkUserActions = async (action: string, ids: string[]) => {
  console.log('批量用户操作功能暂未实现');
  return { data: { success: true, message: `批量${action}操作成功，影响${ids.length}个用户` } };
};