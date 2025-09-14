const os = require('os');

/**
 * 性能监控中间件
 * 监控API响应时间、内存使用、CPU使用等性能指标
 */
class PerformanceMiddleware {
  constructor() {
    this.requestStats = {
      totalRequests: 0,
      totalTime: 0,
      slowRequests: 0,
      errorRequests: 0,
      requestsPerPath: new Map(),
      activeRequests: 0
    };
    
    this.thresholds = {
      slowRequestTime: 5000, // 5秒算慢请求
      highMemoryUsage: 0.9,  // 90%内存使用率算高
      maxActiveRequests: 100 // 最大并发请求数
    };
    
    this.startSystemMonitoring();
  }

  /**
   * 性能监控中间件
   */
  middleware() {
    return (req, res, next) => {
      const startTime = Date.now();
      const originalSend = res.send;
      
      // 增加活跃请求计数
      this.requestStats.activeRequests++;
      
      // 检查并发请求数
      if (this.requestStats.activeRequests > this.thresholds.maxActiveRequests) {
        console.warn(`⚠️ 高并发警告: 当前活跃请求数 ${this.requestStats.activeRequests}`);
      }
      
      // 监控请求路径
      const path = req.path;
      if (!this.requestStats.requestsPerPath.has(path)) {
        this.requestStats.requestsPerPath.set(path, {
          count: 0,
          totalTime: 0,
          errors: 0,
          avgTime: 0
        });
      }
      
      const pathStats = this.requestStats.requestsPerPath.get(path);
      pathStats.count++;

      // 重写response.send方法来捕获响应时间
      const self = this;
      res.send = function(data) {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        // 更新统计信息
        self.updateStats(req, res, duration);
        
        // 记录慢请求
        if (duration > self.thresholds.slowRequestTime) {
          console.warn(`🐌 慢请求警告: ${req.method} ${req.path} - ${duration}ms`);
          self.requestStats.slowRequests++;
        }
        
        // 记录错误请求
        if (res.statusCode >= 400) {
          self.requestStats.errorRequests++;
          pathStats.errors++;
        }
        
        // 减少活跃请求计数
        self.requestStats.activeRequests--;
        
        // 更新路径统计
        pathStats.totalTime += duration;
        pathStats.avgTime = Math.round(pathStats.totalTime / pathStats.count);
        
        // 添加性能头部
        res.set({
          'X-Response-Time': `${duration}ms`,
          'X-Server-Memory': `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
          'X-Active-Requests': self.requestStats.activeRequests.toString()
        });
        
        return originalSend.call(this, data);
      };

      next();
    };
  }

  /**
   * 更新统计信息
   */
  updateStats(req, res, duration) {
    this.requestStats.totalRequests++;
    this.requestStats.totalTime += duration;
  }

  /**
   * 启动系统监控
   */
  startSystemMonitoring() {
    setInterval(() => {
      this.checkSystemHealth();
    }, 30000); // 每30秒检查一次
  }

  /**
   * 检查系统健康状态
   */
  checkSystemHealth() {
    const memUsage = process.memoryUsage();
    const systemMem = os.totalmem();
    const freeMem = os.freemem();
    const memUsagePercent = (systemMem - freeMem) / systemMem;
    
    // 内存使用率警告
    if (memUsagePercent > this.thresholds.highMemoryUsage) {
      console.warn(`⚠️ 高内存使用警告: ${Math.round(memUsagePercent * 100)}%`);
    }
    
    // CPU负载检查
    const loadAvg = os.loadavg();
    const cpuCount = os.cpus().length;
    const loadPercent = loadAvg[0] / cpuCount;
    
    if (loadPercent > 0.8) {
      console.warn(`⚠️ 高CPU负载警告: ${Math.round(loadPercent * 100)}%`);
    }
    
    // 记录性能日志
    if (this.requestStats.totalRequests > 0) {
      const avgResponseTime = Math.round(this.requestStats.totalTime / this.requestStats.totalRequests);
      console.log(`📊 性能统计: 平均响应时间 ${avgResponseTime}ms, 总请求 ${this.requestStats.totalRequests}, 慢请求 ${this.requestStats.slowRequests}, 错误请求 ${this.requestStats.errorRequests}`);
    }
  }

  /**
   * 获取性能统计信息
   */
  getStats() {
    const memUsage = process.memoryUsage();
    const systemMem = os.totalmem();
    const freeMem = os.freemem();
    
    return {
      requests: {
        total: this.requestStats.totalRequests,
        active: this.requestStats.activeRequests,
        slow: this.requestStats.slowRequests,
        errors: this.requestStats.errorRequests,
        avgResponseTime: this.requestStats.totalRequests > 0 
          ? Math.round(this.requestStats.totalTime / this.requestStats.totalRequests) 
          : 0
      },
      memory: {
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
        systemTotal: Math.round(systemMem / 1024 / 1024),
        systemFree: Math.round(freeMem / 1024 / 1024),
        usagePercent: Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100)
      },
      cpu: {
        loadAvg: os.loadavg(),
        cpuCount: os.cpus().length,
        uptime: Math.round(process.uptime())
      },
      pathStats: Array.from(this.requestStats.requestsPerPath.entries()).map(([path, stats]) => ({
        path,
        ...stats
      })).sort((a, b) => b.avgTime - a.avgTime).slice(0, 10) // 取最慢的10个路径
    };
  }

  /**
   * 重置统计信息
   */
  resetStats() {
    this.requestStats = {
      totalRequests: 0,
      totalTime: 0,
      slowRequests: 0,
      errorRequests: 0,
      requestsPerPath: new Map(),
      activeRequests: this.requestStats.activeRequests // 保留活跃请求数
    };
  }

  /**
   * 优化建议
   */
  getOptimizationSuggestions() {
    const stats = this.getStats();
    const suggestions = [];

    // 响应时间建议
    if (stats.requests.avgResponseTime > 2000) {
      suggestions.push({
        type: 'performance',
        level: 'warning',
        message: `平均响应时间较长 (${stats.requests.avgResponseTime}ms)，建议优化数据库查询或添加缓存`
      });
    }

    // 内存使用建议
    if (stats.memory.usagePercent > 80) {
      suggestions.push({
        type: 'memory',
        level: 'warning',
        message: `内存使用率较高 (${stats.memory.usagePercent}%)，建议检查内存泄漏或增加服务器内存`
      });
    }

    // 错误率建议
    const errorRate = (stats.requests.errors / Math.max(stats.requests.total, 1)) * 100;
    if (errorRate > 5) {
      suggestions.push({
        type: 'error',
        level: 'error',
        message: `错误率较高 (${errorRate.toFixed(1)}%)，建议检查错误日志并修复相关问题`
      });
    }

    // 慢请求建议
    const slowRate = (stats.requests.slow / Math.max(stats.requests.total, 1)) * 100;
    if (slowRate > 10) {
      suggestions.push({
        type: 'slow',
        level: 'warning',
        message: `慢请求比例较高 (${slowRate.toFixed(1)}%)，建议优化以下路径：${stats.pathStats.slice(0, 3).map(p => p.path).join(', ')}`
      });
    }

    // 并发请求建议
    if (stats.requests.active > 50) {
      suggestions.push({
        type: 'concurrency',
        level: 'info',
        message: `当前并发请求较高 (${stats.requests.active})，建议监控服务器资源使用情况`
      });
    }

    return suggestions;
  }
}

// 导出单例
const performanceMiddleware = new PerformanceMiddleware();

module.exports = {
  middleware: performanceMiddleware.middleware.bind(performanceMiddleware),
  getStats: performanceMiddleware.getStats.bind(performanceMiddleware),
  resetStats: performanceMiddleware.resetStats.bind(performanceMiddleware),
  getOptimizationSuggestions: performanceMiddleware.getOptimizationSuggestions.bind(performanceMiddleware)
};
