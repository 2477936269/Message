import { apiClient } from '../config/netConfig';

// 供应商余额接口类型定义
export interface VendorBalance {
  id: string;
  vendorBalanceId?: string; // 供应商余额记录ID
  vendorName: string;
  channelId: string;
  channelName: string;
  channelType: string;
  currentBalance: number;
  monthlyBudget: number;
  monthlyUsageAmount: number;
  monthlyUsageCount: number;
  costPerMessage: number;
  balanceAlertThreshold: number;
  balanceAlertEnabled: boolean;
  lastBalanceUpdate: string;
  createdAt: string;
  updatedAt: string;
}

// 供应商余额查询参数
export interface VendorBalanceQueryParams {
  pageNum?: number;
  pageSize?: number;
  vendorName?: string;
  channelType?: string;
  hasBalance?: boolean;
  dateRange?: any[];
  startTime?: string;
  endTime?: string;
}

// 供应商余额创建参数
export interface CreateVendorBalanceParams {
  vendorName: string;
  channelId: string;
  channelName: string;
  channelType: string;
  currentBalance: number;
  monthlyBudget: number;
  costPerMessage: number;
  balanceAlertThreshold: number;
  balanceAlertEnabled: boolean;
}

// 供应商余额更新参数
export interface UpdateVendorBalanceParams extends CreateVendorBalanceParams {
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
 * 供应商余额管理服务类
 */
export class VendorBalanceService {
  /**
   * 获取供应商余额列表
   */
  static async getVendorBalances(params: VendorBalanceQueryParams = {}): Promise<PaginatedResponse<VendorBalance>> {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<VendorBalance>>>('/vendor-balance/query', {
        params: {
          pageNum: params.pageNum || 1,
          pageSize: params.pageSize || 10,
          ...params
        }
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取供应商余额列表失败');
      }
    } catch (error) {
      console.error('获取供应商余额列表失败:', error);
      throw error;
    }
  }

  /**
   * 创建供应商余额记录
   */
  static async createVendorBalance(params: CreateVendorBalanceParams): Promise<VendorBalance> {
    try {
      const response = await apiClient.post<ApiResponse<VendorBalance>>('/vendor-balance/create', params);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '创建供应商余额记录失败');
      }
    } catch (error) {
      console.error('创建供应商余额记录失败:', error);
      throw error;
    }
  }

  /**
   * 更新供应商余额记录
   */
  static async updateVendorBalance(params: UpdateVendorBalanceParams): Promise<VendorBalance> {
    try {
      const { id, ...updateData } = params;
      const response = await apiClient.put<ApiResponse<VendorBalance>>(`/vendor-balance/${id}`, updateData);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '更新供应商余额记录失败');
      }
    } catch (error) {
      console.error('更新供应商余额记录失败:', error);
      throw error;
    }
  }

  /**
   * 删除供应商余额记录
   */
  static async deleteVendorBalance(id: string): Promise<boolean> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(`/vendor-balance/${id}`);

      if (response.data.code === 200) {
        return true;
      } else {
        throw new Error(response.data.message || '删除供应商余额记录失败');
      }
    } catch (error) {
      console.error('删除供应商余额记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取供应商余额详情
   */
  static async getVendorBalanceDetail(id: string): Promise<VendorBalance> {
    try {
      const response = await apiClient.get<ApiResponse<VendorBalance>>(`/vendor-balance/${id}`);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取供应商余额详情失败');
      }
    } catch (error) {
      console.error('获取供应商余额详情失败:', error);
      throw error;
    }
  }

  /**
   * 通用余额操作
   */
  static async balanceOperation(channelId: string, operationType: string, amount: number, description?: string, vendorBalanceId?: string): Promise<VendorBalance> {
    try {
      let targetVendorBalanceId = vendorBalanceId;

      if (!targetVendorBalanceId) {
        // 先同步付费通道，确保有供应商余额记录
        await this.syncPaidChannels();

        // 查询供应商余额记录，找到对应的记录ID
        const vendorBalances = await this.getVendorBalances();
        const vendorBalance = vendorBalances.list.find(vb => vb.channelId === channelId);

        if (!vendorBalance) {
          throw new Error('未找到对应的供应商余额记录，请确保该通道已启用收费功能');
        }

        targetVendorBalanceId = vendorBalance.id;
      }

      // 验证 targetVendorBalanceId 是否有效
      if (!targetVendorBalanceId) {
        throw new Error('无效的供应商余额记录ID');
      }

      // 使用通用操作接口
      console.log('🔍 发送余额操作请求:', {
        channelId,
        vendorBalanceId,
        targetVendorBalanceId,
        url: `/vendor-balance/${targetVendorBalanceId}/operation`,
        data: { operationType, amount, description }
      });

      const response = await apiClient.post<ApiResponse<VendorBalance>>(`/vendor-balance/${targetVendorBalanceId}/operation`, {
        operationType,
        amount,
        description
      });

      console.log('✅ 余额操作响应:', response);

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '余额操作失败');
      }
    } catch (error: any) {
      console.error('余额操作失败:', error);
      console.error('错误详情:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });
      throw error;
    }
  }

  /**
   * 充值供应商余额
   */
  static async rechargeBalance(channelId: string, amount: number, vendorBalanceId?: string): Promise<VendorBalance> {
    try {
      let targetVendorBalanceId = vendorBalanceId;

      if (!targetVendorBalanceId) {
        // 先同步付费通道，确保有供应商余额记录
        await this.syncPaidChannels();

        // 查询供应商余额记录，找到对应的记录ID
        const vendorBalances = await this.getVendorBalances();
        const vendorBalance = vendorBalances.list.find(vb => vb.channelId === channelId);

        if (!vendorBalance) {
          throw new Error('未找到对应的供应商余额记录，请确保该通道已启用收费功能');
        }

        targetVendorBalanceId = vendorBalance.id;
      }

      // 使用供应商余额记录ID进行充值
      const response = await apiClient.post<ApiResponse<VendorBalance>>(`/vendor-balance/${targetVendorBalanceId}/recharge`, {
        amount
      });

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '充值失败');
      }
    } catch (error) {
      console.error('充值失败:', error);
      throw error;
    }
  }

  /**
   * 获取所有付费通道的供应商列表
   */
  static async getPaidChannelVendors(): Promise<string[]> {
    try {
      const response = await apiClient.get<ApiResponse<string[]>>('/vendor-balance/paid-vendors');

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '获取付费供应商列表失败');
      }
    } catch (error) {
      console.error('获取付费供应商列表失败:', error);
      throw error;
    }
  }

  /**
   * 同步付费通道到供应商余额管理
   */
  static async syncPaidChannels(): Promise<boolean> {
    try {
      const response = await apiClient.post<ApiResponse<boolean>>('/vendor-balance/sync-paid-channels');

      if (response.data.code === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || '同步付费通道失败');
      }
    } catch (error) {
      console.error('同步付费通道失败:', error);
      throw error;
    }
  }
}

export default VendorBalanceService;

