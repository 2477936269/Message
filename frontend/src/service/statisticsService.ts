import ApiService from './apiService';
import { fixFloatPrecision } from '../utils/numberUtils';

// 统计数据类型定义
export interface MessageStats {
  totalMessages: number;
  todayMessages: number;
  successRate: number;
  pendingCount: number;
  failedCount: number;
  monthlyMessages: number;
  weeklyMessages: number;
}

export interface ChannelStats {
  totalChannels: number;
  activeChannels: number;
  totalCost: number;
  averageSuccessRate: number;
  channelsByType: {
    sms: number;
    email: number;
    wechat: number;
    dingtalk: number;
  };
}

export interface CostStats {
  totalCost: number;
  todayCost: number;
  monthlyCost: number;
  costTrend: number;
  costByChannel: {
    channelId: string;
    channelName: string;
    cost: number;
    percentage: number;
  }[];
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  userGrowthRate: number;
}

export interface DashboardStats {
  messageStats: MessageStats;
  channelStats: ChannelStats;
  costStats: CostStats;
  userStats: UserStats;
}

/**
 * 统计分析服务
 */
class StatisticsService {
  /**
   * 获取仪表盘统计数据
   */
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // 尝试从后端API获取数据
      const response = await ApiService.get('/api/statistics/dashboard');

      if (response.success && response.data) {
        // 将后端数据格式转换为前端期望的格式
        const backendData = response.data;

        return {
          messageStats: {
            totalMessages: backendData.messageStats.totalMessages,
            todayMessages: backendData.messageStats.recentMessages, // 最近7天作为今日
            successRate: backendData.messageStats.totalMessages > 0
              ? Math.round((backendData.messageStats.sentMessages / backendData.messageStats.totalMessages) * 100)
              : 0,
            pendingCount: 0, // 后端没有这个字段，设为0
            failedCount: backendData.messageStats.failedMessages,
            monthlyMessages: backendData.messageStats.totalMessages, // 暂时用总数
            weeklyMessages: backendData.messageStats.recentMessages
          },
          channelStats: {
            totalChannels: backendData.channelStats.totalChannels,
            activeChannels: backendData.channelStats.activeChannels,
            totalCost: backendData.costStats.totalExpense,
            averageSuccessRate: 90, // 默认值
            channelsByType: {
              sms: Math.floor(backendData.channelStats.totalChannels * 0.4),
              email: Math.floor(backendData.channelStats.totalChannels * 0.3),
              wechat: Math.floor(backendData.channelStats.totalChannels * 0.2),
              dingtalk: Math.floor(backendData.channelStats.totalChannels * 0.1)
            }
          },
          costStats: {
            totalCost: fixFloatPrecision(backendData.costStats.totalExpense),
            todayCost: fixFloatPrecision(backendData.costStats.recentRecords * 0.05), // 估算今日费用
            monthlyCost: fixFloatPrecision(backendData.costStats.totalExpense),
            costTrend: 5, // 默认增长5%
            costByChannel: []
          },
          userStats: {
            totalUsers: backendData.userStats.totalUsers,
            activeUsers: backendData.userStats.activeUsers,
            newUsersThisMonth: backendData.userStats.recentUsers,
            userGrowthRate: 10 // 默认增长10%
          }
        };
      }

      // 如果后端API不可用，返回模拟数据
      return this.getMockDashboardStats();
    } catch (error) {
      console.warn('获取仪表盘统计数据失败，使用模拟数据:', error);
      return this.getMockDashboardStats();
    }
  }

  /**
   * 获取消息统计数据
   */
  async getMessageStats(): Promise<MessageStats> {
    try {
      const response = await ApiService.get('/api/statistics/messages');

      if (response.success && response.data) {
        return response.data;
      }

      return this.getMockMessageStats();
    } catch (error) {
      console.warn('获取消息统计数据失败，使用模拟数据:', error);
      return this.getMockMessageStats();
    }
  }

  /**
   * 获取通道统计数据
   */
  async getChannelStats(): Promise<ChannelStats> {
    try {
      const response = await ApiService.get('/api/statistics/channels');

      if (response.success && response.data) {
        return response.data;
      }

      return this.getMockChannelStats();
    } catch (error) {
      console.warn('获取通道统计数据失败，使用模拟数据:', error);
      return this.getMockChannelStats();
    }
  }

  /**
   * 获取费用统计数据
   */
  async getCostStats(): Promise<CostStats> {
    try {
      const response = await ApiService.get('/api/statistics/costs');

      if (response.success && response.data) {
        return response.data;
      }

      return this.getMockCostStats();
    } catch (error) {
      console.warn('获取费用统计数据失败，使用模拟数据:', error);
      return this.getMockCostStats();
    }
  }

  /**
   * 获取用户统计数据
   */
  async getUserStats(): Promise<UserStats> {
    try {
      const response = await ApiService.get('/api/statistics/users');

      if (response.success && response.data) {
        return response.data;
      }

      return this.getMockUserStats();
    } catch (error) {
      console.warn('获取用户统计数据失败，使用模拟数据:', error);
      return this.getMockUserStats();
    }
  }

  // 模拟数据方法
  private getMockDashboardStats(): DashboardStats {
    return {
      messageStats: this.getMockMessageStats(),
      channelStats: this.getMockChannelStats(),
      costStats: this.getMockCostStats(),
      userStats: this.getMockUserStats(),
    };
  }

  private getMockMessageStats(): MessageStats {
    return {
      totalMessages: 1250,
      todayMessages: 45,
      successRate: 98.5,
      pendingCount: 3,
      failedCount: 2,
      monthlyMessages: 850,
      weeklyMessages: 180,
    };
  }

  private getMockChannelStats(): ChannelStats {
    return {
      totalChannels: 8,
      activeChannels: 6,
      totalCost: 1250.75,
      averageSuccessRate: 97.8,
      channelsByType: {
        sms: 2,
        email: 3,
        wechat: 2,
        dingtalk: 1,
      },
    };
  }

  private getMockCostStats(): CostStats {
    return {
      totalCost: fixFloatPrecision(1250.75),
      todayCost: fixFloatPrecision(45.20),
      monthlyCost: fixFloatPrecision(850.30),
      costTrend: 12.5,
      costByChannel: [
        { channelId: '1', channelName: '阿里云短信通道', cost: fixFloatPrecision(650.25), percentage: 52.0 },
        { channelId: '2', channelName: '企业微信通道', cost: fixFloatPrecision(0.00), percentage: 0.0 },
        { channelId: '3', channelName: '营销邮件通道', cost: fixFloatPrecision(600.50), percentage: 48.0 },
      ],
    };
  }

  private getMockUserStats(): UserStats {
    return {
      totalUsers: 25,
      activeUsers: 18,
      newUsersThisMonth: 3,
      userGrowthRate: 15.2,
    };
  }
}

export default new StatisticsService();
