const cacheService = require('./cacheService');

class SmartCacheService {
  constructor() {
    this.cache = cacheService;
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      errors: 0
    };
    this.preloadKeys = new Set();
    this.warmupQueue = [];
    this.isWarmingUp = false;
  }

  /**
   * 智能获取缓存
   */
  async get(key, fallbackFn = null, options = {}) {
    try {
      const cached = this.cache.get(key);
      
      if (cached) {
        this.stats.hits++;
        console.log(`📦 缓存命中: ${key}`);
        return cached;
      }
      
      this.stats.misses++;
      console.log(`❌ 缓存未命中: ${key}`);
      
      // 如果有fallback函数，执行并缓存结果
      if (fallbackFn && typeof fallbackFn === 'function') {
        try {
          const result = await fallbackFn();
          this.set(key, result, options.ttl);
          return result;
        } catch (error) {
          this.stats.errors++;
          console.error(`❌ 缓存fallback执行失败: ${key}`, error);
          throw error;
        }
      }
      
      return null;
    } catch (error) {
      this.stats.errors++;
      console.error(`❌ 缓存获取失败: ${key}`, error);
      return null;
    }
  }

  /**
   * 智能设置缓存
   */
  set(key, value, ttl = null, options = {}) {
    try {
      this.cache.set(key, value, ttl);
      this.stats.sets++;
      
      // 如果是预加载键，添加到预加载集合
      if (options.preload) {
        this.preloadKeys.add(key);
      }
      
      console.log(`💾 缓存设置: ${key}`);
      return true;
    } catch (error) {
      this.stats.errors++;
      console.error(`❌ 缓存设置失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 智能删除缓存
   */
  delete(key) {
    try {
      this.cache.delete(key);
      this.stats.deletes++;
      this.preloadKeys.delete(key);
      console.log(`🗑️ 缓存删除: ${key}`);
      return true;
    } catch (error) {
      this.stats.errors++;
      console.error(`❌ 缓存删除失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 批量删除缓存
   */
  deletePattern(pattern) {
    try {
      const keys = Array.from(this.cache.cache.keys());
      const matchingKeys = keys.filter(key => key.includes(pattern));
      
      matchingKeys.forEach(key => this.delete(key));
      
      console.log(`🗑️ 批量删除缓存: ${pattern} (${matchingKeys.length}个)`);
      return matchingKeys.length;
    } catch (error) {
      this.stats.errors++;
      console.error(`❌ 批量删除缓存失败: ${pattern}`, error);
      return 0;
    }
  }

  /**
   * 缓存预热
   */
  async warmup(warmupTasks = []) {
    if (this.isWarmingUp) {
      console.log('⚠️ 缓存预热已在进行中');
      return;
    }

    this.isWarmingUp = true;
    console.log('🔥 开始缓存预热...');

    try {
      const results = await Promise.allSettled(
        warmupTasks.map(async (task) => {
          try {
            const result = await task.fn();
            this.set(task.key, result, task.ttl, { preload: true });
            return { key: task.key, success: true };
          } catch (error) {
            console.error(`❌ 预热任务失败: ${task.key}`, error);
            return { key: task.key, success: false, error: error.message };
          }
        })
      );

      const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
      const failureCount = results.length - successCount;

      console.log(`🔥 缓存预热完成: 成功 ${successCount} 个，失败 ${failureCount} 个`);
      
      return {
        total: results.length,
        success: successCount,
        failed: failureCount,
        results: results.map(r => r.status === 'fulfilled' ? r.value : { success: false, error: r.reason })
      };
    } finally {
      this.isWarmingUp = false;
    }
  }

  /**
   * 添加预热任务到队列
   */
  addWarmupTask(task) {
    this.warmupQueue.push(task);
  }

  /**
   * 执行预热队列
   */
  async executeWarmupQueue() {
    if (this.warmupQueue.length === 0) {
      console.log('📋 预热队列为空');
      return;
    }

    const tasks = [...this.warmupQueue];
    this.warmupQueue = [];
    
    await this.warmup(tasks);
  }

  /**
   * 缓存失效策略
   */
  invalidateByPattern(pattern) {
    return this.deletePattern(pattern);
  }

  /**
   * 智能失效（基于时间或条件）
   */
  smartInvalidate(key, condition = null) {
    if (condition && typeof condition === 'function') {
      const cached = this.cache.get(key);
      if (cached && condition(cached)) {
        return this.delete(key);
      }
    }
    return false;
  }

  /**
   * 获取缓存统计
   */
  getStats() {
    const cacheStats = this.cache.getStats();
    const hitRate = (this.stats.hits + this.stats.misses) > 0 ? 
      (this.stats.hits / (this.stats.hits + this.stats.misses) * 100).toFixed(2) : 0;

    return {
      ...cacheStats,
      performance: {
        hits: this.stats.hits,
        misses: this.stats.misses,
        sets: this.stats.sets,
        deletes: this.stats.deletes,
        errors: this.stats.errors,
        hitRate: `${hitRate}%`,
        totalRequests: this.stats.hits + this.stats.misses
      },
      preload: {
        preloadKeys: this.preloadKeys.size,
        warmupQueue: this.warmupQueue.length,
        isWarmingUp: this.isWarmingUp
      }
    };
  }

  /**
   * 重置统计
   */
  resetStats() {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      errors: 0
    };
    console.log('📊 缓存统计已重置');
  }

  /**
   * 清空所有缓存
   */
  clear() {
    this.cache.clear();
    this.preloadKeys.clear();
    this.warmupQueue = [];
    this.resetStats();
    console.log('🧹 所有缓存已清空');
  }

  /**
   * 健康检查
   */
  healthCheck() {
    try {
      const stats = this.getStats();
      const isHealthy = stats.performance.errors < 10; // 错误数少于10个认为健康
      
      return {
        status: isHealthy ? 'healthy' : 'unhealthy',
        stats,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// 创建全局智能缓存实例
const smartCacheService = new SmartCacheService();

// 定期执行预热队列
setInterval(() => {
  smartCacheService.executeWarmupQueue();
}, 5 * 60 * 1000); // 每5分钟执行一次

// 定期清理过期缓存
setInterval(() => {
  smartCacheService.cache.cleanup();
}, 60 * 1000); // 每分钟清理一次

module.exports = smartCacheService;
