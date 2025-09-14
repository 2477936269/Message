const { PrismaClient } = require('../generated/prisma');

// 创建Prisma客户端实例
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// 数据库连接管理
class PrismaService {
  constructor() {
    this.prisma = prisma;
  }

  /**
   * 获取Prisma客户端实例
   */
  getClient() {
    return this.prisma;
  }

  /**
   * 检查数据库连接
   */
  async checkConnection() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      console.error('数据库连接检查失败:', error);
      return false;
    }
  }

  /**
   * 关闭数据库连接
   */
  async disconnect() {
    await this.prisma.$disconnect();
  }

  /**
   * 执行事务
   */
  async transaction(callback) {
    return await this.prisma.$transaction(callback);
  }

  /**
   * 健康检查
   */
  async healthCheck() {
    try {
      const start = Date.now();
      await this.prisma.$queryRaw`SELECT 1`;
      const duration = Date.now() - start;
      
      return {
        status: 'healthy',
        database: 'connected',
        responseTime: duration,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        database: 'disconnected',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// 创建单例实例
const prismaService = new PrismaService();

// 优雅关闭处理
process.on('beforeExit', async () => {
  await prismaService.disconnect();
});

process.on('SIGINT', async () => {
  await prismaService.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prismaService.disconnect();
  process.exit(0);
});

module.exports = prismaService;
