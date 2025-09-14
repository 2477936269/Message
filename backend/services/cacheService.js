const NodeCache = require('node-cache');

/**
 * 缓存服务
 * 提供Token缓存、配置缓存等功能，提升性能
 */
class CacheService {
  constructor() {
    // Token缓存：TTL 7000秒（企业微信Token有效期7200秒，留200秒缓冲）
    this.tokenCache = new NodeCache({ 
      stdTTL: 7000, 
      checkperiod: 600, // 每10分钟检查过期
      deleteOnExpire: true,
      useClones: false
    });
    
    // 配置缓存：TTL 300秒（5分钟）
    this.configCache = new NodeCache({ 
      stdTTL: 300, 
      checkperiod: 60,
      deleteOnExpire: true,
      useClones: false
    });
    
    // 应用信息缓存：TTL 1800秒（30分钟）
    this.appInfoCache = new NodeCache({ 
      stdTTL: 1800, 
      checkperiod: 300,
      deleteOnExpire: true,
      useClones: false
    });

    // 性能统计
    this.stats = {
      tokenCache: { hits: 0, misses: 0, sets: 0 },
      configCache: { hits: 0, misses: 0, sets: 0 },
      appInfoCache: { hits: 0, misses: 0, sets: 0 }
    };

    this.setupEventListeners();
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    // Token缓存事件
    this.tokenCache.on('set', (key, value) => {
      this.stats.tokenCache.sets++;
      console.log(`📦 Token缓存设置: ${key}`);
    });

    this.tokenCache.on('expired', (key, value) => {
      console.log(`⏰ Token缓存过期: ${key}`);
    });

    this.tokenCache.on('del', (key, value) => {
      console.log(`🗑️ Token缓存删除: ${key}`);
    });

    // 配置缓存事件
    this.configCache.on('set', (key, value) => {
      this.stats.configCache.sets++;
      console.log(`📦 配置缓存设置: ${key}`);
    });

    // 应用信息缓存事件
    this.appInfoCache.on('set', (key, value) => {
      this.stats.appInfoCache.sets++;
      console.log(`📦 应用信息缓存设置: ${key}`);
    });
  }

  /**
   * Token相关缓存方法
   */

  // 生成Token缓存键
  generateTokenKey(corpId, secret) {
    const hash = require('crypto')
      .createHash('sha256')
      .update(`${corpId}_${secret}`)
      .digest('hex')
      .substring(0, 16);
    return `token_${hash}`;
  }

  // 获取缓存的Token
  getToken(corpId, secret) {
    const key = this.generateTokenKey(corpId, secret);
    const token = this.tokenCache.get(key);
    
    if (token) {
      this.stats.tokenCache.hits++;
      console.log(`🎯 Token缓存命中: ${key}`);
      return token;
    } else {
      this.stats.tokenCache.misses++;
      console.log(`❌ Token缓存未命中: ${key}`);
      return null;
    }
  }

  // 设置Token缓存
  setToken(corpId, secret, tokenData) {
    const key = this.generateTokenKey(corpId, secret);
    
    // 计算实际TTL（基于Token的expires_in）
    let ttl = 7000; // 默认7000秒
    if (tokenData.expires_in && tokenData.expires_in > 0) {
      ttl = Math.min(tokenData.expires_in - 200, 7000); // 减去200秒缓冲时间
    }

    const cacheData = {
      ...tokenData,
      cachedAt: Date.now(),
      expiresAt: Date.now() + (ttl * 1000)
    };

    this.tokenCache.set(key, cacheData, ttl);
    return cacheData;
  }

  // 删除Token缓存
  deleteToken(corpId, secret) {
    const key = this.generateTokenKey(corpId, secret);
    return this.tokenCache.del(key);
  }

  /**
   * 应用信息相关缓存方法
   */

  // 生成应用信息缓存键
  generateAppInfoKey(corpId, agentId) {
    return `appinfo_${corpId}_${agentId}`;
  }

  // 获取缓存的应用信息
  getAppInfo(corpId, agentId) {
    const key = this.generateAppInfoKey(corpId, agentId);
    const appInfo = this.appInfoCache.get(key);
    
    if (appInfo) {
      this.stats.appInfoCache.hits++;
      console.log(`🎯 应用信息缓存命中: ${key}`);
      return appInfo;
    } else {
      this.stats.appInfoCache.misses++;
      console.log(`❌ 应用信息缓存未命中: ${key}`);
      return null;
    }
  }

  // 设置应用信息缓存
  setAppInfo(corpId, agentId, appInfoData) {
    const key = this.generateAppInfoKey(corpId, agentId);
    const cacheData = {
      ...appInfoData,
      cachedAt: Date.now()
    };

    this.appInfoCache.set(key, cacheData);
    return cacheData;
  }

  // 删除应用信息缓存
  deleteAppInfo(corpId, agentId) {
    const key = this.generateAppInfoKey(corpId, agentId);
    return this.appInfoCache.del(key);
  }

  /**
   * 配置相关缓存方法
   */

  // 生成配置缓存键
  generateConfigKey(type, identifier) {
    return `config_${type}_${identifier}`;
  }

  // 获取缓存的配置
  getConfig(type, identifier) {
    const key = this.generateConfigKey(type, identifier);
    const config = this.configCache.get(key);
    
    if (config) {
      this.stats.configCache.hits++;
      console.log(`🎯 配置缓存命中: ${key}`);
      return config;
    } else {
      this.stats.configCache.misses++;
      console.log(`❌ 配置缓存未命中: ${key}`);
      return null;
    }
  }

  // 设置配置缓存
  setConfig(type, identifier, configData, ttl = 300) {
    const key = this.generateConfigKey(type, identifier);
    const cacheData = {
      ...configData,
      cachedAt: Date.now()
    };

    this.configCache.set(key, cacheData, ttl);
    return cacheData;
  }

  // 删除配置缓存
  deleteConfig(type, identifier) {
    const key = this.generateConfigKey(type, identifier);
    return this.configCache.del(key);
  }

  /**
   * 通用缓存方法
   */

  // 获取所有缓存统计
  getStats() {
    return {
      tokenCache: {
        ...this.stats.tokenCache,
        keys: this.tokenCache.keys().length,
        hitRate: this.stats.tokenCache.hits / Math.max(this.stats.tokenCache.hits + this.stats.tokenCache.misses, 1) * 100
      },
      configCache: {
        ...this.stats.configCache,
        keys: this.configCache.keys().length,
        hitRate: this.stats.configCache.hits / Math.max(this.stats.configCache.hits + this.stats.configCache.misses, 1) * 100
      },
      appInfoCache: {
        ...this.stats.appInfoCache,
        keys: this.appInfoCache.keys().length,
        hitRate: this.stats.appInfoCache.hits / Math.max(this.stats.appInfoCache.hits + this.stats.appInfoCache.misses, 1) * 100
      }
    };
  }

  // 清空所有缓存
  clearAll() {
    this.tokenCache.flushAll();
    this.configCache.flushAll();
    this.appInfoCache.flushAll();
    console.log('🗑️ 所有缓存已清空');
  }

  // 重置统计信息
  resetStats() {
    this.stats = {
      tokenCache: { hits: 0, misses: 0, sets: 0 },
      configCache: { hits: 0, misses: 0, sets: 0 },
      appInfoCache: { hits: 0, misses: 0, sets: 0 }
    };
    console.log('📊 缓存统计已重置');
  }

  // 获取缓存健康状况
  getHealth() {
    const stats = this.getStats();
    const overallHitRate = (
      (stats.tokenCache.hits + stats.configCache.hits + stats.appInfoCache.hits) /
      Math.max(
        (stats.tokenCache.hits + stats.tokenCache.misses + 
         stats.configCache.hits + stats.configCache.misses + 
         stats.appInfoCache.hits + stats.appInfoCache.misses), 1
      ) * 100
    );

    return {
      status: overallHitRate > 50 ? 'healthy' : overallHitRate > 20 ? 'warning' : 'critical',
      overallHitRate: Math.round(overallHitRate * 100) / 100,
      totalKeys: stats.tokenCache.keys + stats.configCache.keys + stats.appInfoCache.keys,
      memoryUsage: {
        tokenCache: this.tokenCache.getStats(),
        configCache: this.configCache.getStats(),
        appInfoCache: this.appInfoCache.getStats()
      },
      recommendations: this.getRecommendations(stats)
    };
  }

  // 获取优化建议
  getRecommendations(stats) {
    const recommendations = [];

    // Token缓存建议
    if (stats.tokenCache.hitRate < 30) {
      recommendations.push({
        type: 'token',
        level: 'warning',
        message: 'Token缓存命中率较低，可能需要调整缓存策略或检查Token失效原因'
      });
    }

    // 配置缓存建议
    if (stats.configCache.hitRate < 50) {
      recommendations.push({
        type: 'config',
        level: 'info',
        message: '配置缓存命中率可以进一步提升，考虑增加缓存时间'
      });
    }

    // 应用信息缓存建议
    if (stats.appInfoCache.hitRate > 90) {
      recommendations.push({
        type: 'appInfo',
        level: 'success',
        message: '应用信息缓存命中率很高，缓存策略效果良好'
      });
    }

    return recommendations;
  }

  /**
   * 智能缓存管理
   */

  // 预热缓存
  async warmupCache(configs) {
    console.log('🔥 开始预热缓存...');
    
    for (const config of configs) {
      try {
        // 这里可以预加载常用的Token和配置
        console.log(`🔥 预热配置: ${config.corpId}`);
        // 实际实现中可以调用相关API预加载数据
      } catch (error) {
        console.warn(`⚠️ 预热失败 ${config.corpId}:`, error.message);
      }
    }
    
    console.log('🔥 缓存预热完成');
  }

  // 缓存清理策略
  cleanup() {
    console.log('🧹 开始缓存清理...');
    
    // 强制检查过期项
    this.tokenCache.checkperiod = 1;
    this.configCache.checkperiod = 1;
    this.appInfoCache.checkperiod = 1;
    
    setTimeout(() => {
      // 恢复正常检查间隔
      this.tokenCache.checkperiod = 600;
      this.configCache.checkperiod = 60;
      this.appInfoCache.checkperiod = 300;
      
      console.log('🧹 缓存清理完成');
    }, 2000);
  }
}

// 导出单例
const cacheService = new CacheService();

module.exports = cacheService;







