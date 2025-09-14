// import { message } from '../../../utils/message';
// 企业微信验证服务
export class WecomValidationService {
  private static instance: WecomValidationService;

  public static getInstance(): WecomValidationService {
    if (!WecomValidationService.instance) {
      WecomValidationService.instance = new WecomValidationService();
    }
    return WecomValidationService.instance;
  }

  /**
   * 验证企业微信配置
   */
  async validateWecomConfig(config: any, options: ValidationOptions = {}): Promise<ValidationResult> {
    const {
      useThirdParty = false,
      useTencentProxy = false,
      enableRetry = true,
      maxRetries = 3,
      enableCache = true
    } = options;

    const result: ValidationResult = {
      success: false,
      details: [],
      errors: [],
      warnings: [],
      performance: {
        startTime: Date.now(),
        endTime: 0,
        duration: 0,
        steps: []
      }
    };

    console.log('🚀 开始验证企业微信配置:', config);
    console.log('🔧 验证选项:', options);

    // 缓存检查
    if (enableCache) {
      const cached = this.getCachedValidation(config);
      if (cached && this.isCacheValid(cached)) {
        console.log('📦 使用缓存的验证结果');
        result.details.push('📦 使用缓存结果，提升响应速度');
        return cached.result;
      }
    }

    try {
      // 1. 基础配置验证
      const stepStart = Date.now();
      console.log('📋 步骤1: 基础配置验证');
      const basicValidation = this.validateBasicConfig(config);
      this.recordStep(result, '基础配置验证', stepStart);
      console.log('📋 基础配置验证结果:', basicValidation);

      if (!basicValidation.success) {
        console.log('❌ 基础配置验证失败，返回错误');
        result.errors.push(...basicValidation.errors);
        this.finalizeResult(result);
        return result;
      }

      // 2. 腾讯云代理连接测试（如果启用）
      if (useTencentProxy) {
        const proxyStart = Date.now();
        const proxyValidation = await this.testTencentProxyConnection(enableRetry, maxRetries);
        this.recordStep(result, '腾讯云代理连接测试', proxyStart);

        if (!proxyValidation.success) {
          result.warnings = result.warnings || [];
          result.warnings.push('⚠️ 腾讯云代理连接失败，将回退到原生API');
          result.warnings.push(...proxyValidation.errors);
        } else {
          result.details.push('✅ 腾讯云代理连接正常');
        }
      }

      // 3. 网络连接测试
      const networkStart = Date.now();
      const networkValidation = await this.testNetworkConnection(enableRetry, maxRetries);
      this.recordStep(result, '网络连接测试', networkStart);

      if (!networkValidation.success) {
        result.errors.push(...networkValidation.errors);
        this.finalizeResult(result);
        return result;
      }

      // 4. 应用权限验证（支持智能路由）
      const permissionStart = Date.now();
      const permissionValidation = await this.validateAppPermissions(config, {
        useThirdParty,
        useTencentProxy,
        enableRetry,
        maxRetries
      });
      this.recordStep(result, '应用权限验证', permissionStart);

      if (!permissionValidation.success) {
        result.errors.push(...permissionValidation.errors);
        result.warnings = result.warnings || [];
        result.warnings.push(...permissionValidation.warnings || []);
        this.finalizeResult(result);
        return result;
      }

      // 5. 消息格式验证
      const messageStart = Date.now();
      const messageValidation = this.validateMessageFormat();
      this.recordStep(result, '消息格式验证', messageStart);

      if (!messageValidation.success) {
        result.errors.push(...messageValidation.errors);
        this.finalizeResult(result);
        return result;
      }

      result.success = true;
      const serviceType = useTencentProxy ? '腾讯云代理服务' :
                         useThirdParty ? '第三方服务' : '原生企业微信API';
      result.details.push(`✅ 所有验证通过，${serviceType}配置正确`);

      // 缓存成功的验证结果
      if (enableCache) {
        this.cacheValidation(config, result);
      }

      this.finalizeResult(result);
      return result;

    } catch (error: any) {
      console.error('验证过程中发生异常:', error);
      result.errors.push(`验证过程中发生错误: ${error.message}`);

      // 如果启用重试且还有重试次数
      if (enableRetry && maxRetries > 0) {
        console.log(`🔄 启动重试机制，剩余重试次数: ${maxRetries - 1}`);
        return this.validateWecomConfig(config, {
          ...options,
          maxRetries: maxRetries - 1
        });
      }

      this.finalizeResult(result);
      return result;
    }
  }

  /**
   * 验证基础配置
   */
  private validateBasicConfig(config: any): ValidationResult {
    const result: ValidationResult = {
      success: false,
      details: [],
      errors: []
    };

    console.log('🔍 开始验证基础配置:', config);

    // 检查必需字段
    if (!config.corpId || config.corpId.trim() === '') {
      result.errors.push('❌ 企业ID不能为空');
      console.log('❌ 企业ID为空');
    } else {
      result.details.push('✅ 企业ID配置正确');
      console.log('✅ 企业ID不为空:', config.corpId);
    }

    if (!config.agentId || config.agentId.trim() === '') {
      result.errors.push('❌ 应用ID不能为空');
      console.log('❌ 应用ID为空');
    } else {
      result.details.push('✅ 应用ID配置正确');
      console.log('✅ 应用ID不为空:', config.agentId);
    }

    if (!config.secret || config.secret.trim() === '') {
      result.errors.push('❌ 应用密钥不能为空');
      console.log('❌ 应用密钥为空');
    } else {
      result.details.push('✅ 应用密钥配置正确');
      console.log('✅ 应用密钥不为空，长度:', config.secret.length);
    }

    // 检查企业ID格式 - 支持多种格式
    // 企业微信企业ID支持多种格式：ww_开头、纯数字、字母数字组合等
    if (config.corpId) {
      console.log('🔍 验证企业ID格式:', config.corpId);

      // 检查企业ID格式 - 只允许字母、数字、下划线、连字符
      const corpIdPattern = /^[a-zA-Z0-9_-]+$/;
      const formatValid = corpIdPattern.test(config.corpId);
      console.log('🔍 企业ID格式验证结果:', formatValid);
      console.log('🔍 企业ID长度:', config.corpId.length);

      if (!formatValid) {
        result.errors.push('❌ 企业ID格式错误，只能包含字母、数字、下划线和连字符');
        console.log('❌ 企业ID格式验证失败');
      } else {
        result.details.push('✅ 企业ID格式正确');
        console.log('✅ 企业ID格式验证通过');

        // 检查企业ID长度
        if (config.corpId.length < 3) {
          result.errors.push('❌ 企业ID长度不足，至少3位');
          console.log('❌ 企业ID长度不足:', config.corpId.length);
        } else if (config.corpId.length > 64) {
          result.errors.push('❌ 企业ID长度过长，最多64位');
          console.log('❌ 企业ID长度过长:', config.corpId.length);
        } else {
          result.details.push(`✅ 企业ID长度正确 (${config.corpId.length}位)`);
          console.log('✅ 企业ID长度正确:', config.corpId.length);
        }
      }
    }

    // 检查应用ID是否为数字
    if (config.agentId) {
      const agentIdValid = !isNaN(Number(config.agentId));
      console.log('🔍 应用ID验证:', config.agentId, '是否为数字:', agentIdValid);

      if (!agentIdValid) {
        result.errors.push('❌ 应用ID必须是数字');
        console.log('❌ 应用ID不是数字');
      } else {
        console.log('✅ 应用ID是数字');
      }
    }

    // 检查密钥长度
    if (config.secret) {
      const secretValid = config.secret.length >= 10;
      console.log('🔍 密钥长度验证:', config.secret.length, '是否>=10:', secretValid);

      if (!secretValid) {
        result.errors.push('❌ 应用密钥长度不足，至少10位');
        console.log('❌ 密钥长度不足:', config.secret.length);
      } else {
        console.log('✅ 密钥长度足够:', config.secret.length);
      }
    }

    result.success = result.errors.length === 0;
    console.log('🔍 基础配置验证结果:', result.success, '错误数:', result.errors.length);

    return result;
  }



  /**
   * 验证应用权限（支持智能路由）
   */
  private async validateAppPermissions(config: any, options: any = {}): Promise<ValidationResult> {
    const {
      useThirdParty = false,
      useTencentProxy = false,
      enableRetry = true,
      maxRetries = 3
    } = options;

    const result: ValidationResult = {
      success: false,
      details: [],
      errors: [],
      warnings: []
    };

    try {
      // 智能路由：优先使用腾讯云代理，失败时回退
      let tokenData: any = null;
      let method = '';

      if (useTencentProxy) {
        console.log('🔄 尝试使用腾讯云代理获取Token...');
        try {
          const proxyResponse = await this.requestWithRetry(() =>
            fetch('http://192.168.179.130:50033/api/wecom/validate-token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                corpId: config.corpId,
                secret: config.secret,
                useTencentProxy: true
              }),
              signal: AbortSignal.timeout(10000) // 10秒超时
            }), enableRetry, maxRetries
          );

          if (proxyResponse.ok) {
            tokenData = await proxyResponse.json();
            method = '腾讯云代理';
            if (tokenData.success) {
              result.details.push('✅ 腾讯云代理Token获取成功');
            }
          }
        } catch (proxyError: any) {
          console.warn('腾讯云代理获取Token失败，回退到原生API:', proxyError.message);
          result.warnings?.push('⚠️ 腾讯云代理失败，已自动回退到原生API');
        }
      }

      // 如果腾讯云代理失败或未启用，使用原生API
      if (!tokenData?.success) {
        console.log('🔄 使用原生API获取Token...');
        const nativeResponse = await this.requestWithRetry(() =>
          fetch('http://192.168.179.130:50033/api/wecom/validate-token', {
        method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          corpId: config.corpId,
          secret: config.secret,
              useThirdParty: useThirdParty,
              useTencentProxy: false
            }),
            signal: AbortSignal.timeout(15000) // 15秒超时
          }), enableRetry, maxRetries
        );

        if (nativeResponse.ok) {
          tokenData = await nativeResponse.json();
          method = useThirdParty ? '第三方服务' : '原生API';
        }
      }

      if (tokenData?.success) {
        result.details.push(`✅ 应用权限验证通过 (${method})`);
        result.details.push(`✅ Access Token获取成功，有效期: ${tokenData.expiresIn}秒`);

        // 验证应用信息（优先使用腾讯云代理）
        let appData: any = null;

        if (useTencentProxy) {
          try {
            const proxyAppResponse = await this.requestWithRetry(() =>
              fetch('http://192.168.179.130:50033/api/wecom/get-app-info', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  accessToken: tokenData.accessToken,
                  agentId: config.agentId,
                  useTencentProxy: true
                }),
                signal: AbortSignal.timeout(10000)
              }), enableRetry, Math.min(maxRetries, 2) // 应用信息获取最多重试2次
            );

            if (proxyAppResponse.ok) {
              appData = await proxyAppResponse.json();
              if (appData.success) {
                result.details.push('✅ 腾讯云代理应用信息获取成功');
              }
            }
          } catch (proxyAppError: any) {
            console.warn('腾讯云代理获取应用信息失败:', proxyAppError.message);
            result.warnings?.push('⚠️ 腾讯云代理获取应用信息失败，这可能是IP白名单限制');
          }
        }

        // 如果腾讯云代理失败，使用原生API（但可能会遇到IP限制）
        if (!appData?.success) {
          try {
            const nativeAppResponse = await fetch('http://192.168.179.130:50033/api/wecom/get-app-info', {
            method: 'POST',
              headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accessToken: tokenData.accessToken,
                agentId: config.agentId,
                useTencentProxy: false
              }),
              signal: AbortSignal.timeout(10000)
            });

            if (nativeAppResponse.ok) {
              appData = await nativeAppResponse.json();
            }
          } catch (nativeAppError: any) {
            console.warn('原生API获取应用信息失败:', nativeAppError.message);
            result.warnings?.push('⚠️ 应用信息获取失败，可能是IP白名单限制，但不影响消息发送功能');
          }
        }

        if (appData?.success) {
          result.details.push('✅ 应用信息验证通过');
          result.details.push(`✅ 应用名称: ${appData.appInfo?.name || '未设置'}`);
          result.details.push(`✅ 应用ID: ${appData.appInfo?.agentId}`);
        } else if (appData?.message?.includes('not allow to access from your ip')) {
          result.warnings?.push('⚠️ IP白名单限制：无法获取应用详细信息，但Token有效，可以发送消息');
          result.details.push('✅ Token验证成功，具备基本发送权限');
        } else {
          result.warnings?.push(`⚠️ 应用信息获取失败: ${appData?.message || '未知错误'}`);
        }

        result.success = true;
      } else {
        result.errors.push(`❌ Access Token获取失败: ${tokenData?.message || '未知错误'}`);

        // 提供错误码的详细说明
        if (tokenData?.message?.includes('40013')) {
          result.errors.push('💡 错误40013: 企业ID或应用密钥无效，请检查配置');
        } else if (tokenData?.message?.includes('40001')) {
          result.errors.push('💡 错误40001: 应用密钥无效，请检查secret配置');
        }
      }

    } catch (error: any) {
      console.error('应用权限验证异常:', error);
      result.errors.push(`❌ 应用权限验证失败: ${error.message}`);

      // 网络错误的友好提示
      if (error.name === 'AbortError') {
        result.errors.push('💡 请求超时，请检查网络连接或稍后重试');
      } else if (error.message.includes('fetch')) {
        result.errors.push('💡 网络请求失败，请检查网络连接');
      }
    }

    return result;
  }

  /**
   * 验证消息格式
   */
  private validateMessageFormat(): ValidationResult {
    const result: ValidationResult = {
      success: false,
      details: [],
      errors: []
    };

    // 测试消息格式
    const testMessages = [
      {
        type: 'text',
        content: '这是一条测试文本消息',
        maxLength: 2048
      },
      {
        type: 'markdown',
        content: '# 测试标题\n这是一条测试Markdown消息',
        maxLength: 4096
      }
    ];

    testMessages.forEach(msg => {
      if (msg.content.length <= msg.maxLength) {
        result.details.push(`✅ ${msg.type}消息格式验证通过`);
      } else {
        result.errors.push(`❌ ${msg.type}消息长度超出限制(${msg.maxLength}字符)`);
      }
    });

    // 验证消息类型支持
    const supportedTypes = ['text', 'markdown', 'image', 'file'];
    result.details.push(`✅ 支持的消息类型: ${supportedTypes.join(', ')}`);

    result.success = result.errors.length === 0;
    return result;
  }

  /**
   * 测试腾讯云代理连接
   */
  private async testTencentProxyConnection(enableRetry: boolean = true, maxRetries: number = 3): Promise<ValidationResult> {
    const result: ValidationResult = {
      success: false,
      details: [],
      errors: []
    };

    try {
      const response = await this.requestWithRetry(() =>
        fetch('http://192.168.179.130:50033/api/wecom/test-tencent-proxy', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(8000) // 8秒超时
        }), enableRetry, maxRetries
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          result.success = true;
          result.details.push('✅ 腾讯云代理连接正常');
          result.details.push(`✅ 响应: ${data.message}`);
        } else {
          result.errors.push(`❌ 腾讯云代理连接失败: ${data.message}`);
        }
      } else {
        result.errors.push(`❌ 腾讯云代理连接失败，状态码: ${response.status}`);
      }
    } catch (error: any) {
      result.errors.push(`❌ 腾讯云代理连接失败: ${error.message}`);
    }

    return result;
  }

  /**
   * 更新网络连接测试方法
   */
  private async testNetworkConnection(enableRetry: boolean = true, maxRetries: number = 3): Promise<ValidationResult> {
    const result: ValidationResult = {
      success: false,
      details: [],
      errors: []
    };

    try {
      const response = await this.requestWithRetry(() =>
        fetch('http://192.168.179.130:50033/api/health', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(5000) // 5秒超时
        }), enableRetry, maxRetries
      );

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'ok') {
          result.success = true;
          result.details.push('✅ 后端服务连接正常');
          result.details.push('✅ 数据库连接正常');
        } else {
          result.errors.push('❌ 后端服务状态异常');
        }
      } else {
        result.errors.push(`❌ 后端服务连接失败，状态码: ${response.status}`);
      }
    } catch (error: any) {
      result.errors.push(`❌ 网络连接失败: ${error.message}`);
    }

    return result;
  }

  /**
   * 智能重试机制
   */
  private async requestWithRetry<T>(
    requestFn: () => Promise<T>,
    enableRetry: boolean = true,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const result = await requestFn();
        if (attempt > 0) {
          console.log(`✅ 第${attempt + 1}次重试成功`);
        }
        return result;
      } catch (error: any) {
        lastError = error;

        if (!enableRetry || attempt >= maxRetries) {
          break;
        }

        const delay = baseDelay * Math.pow(2, attempt); // 指数退避
        console.log(`⚠️ 第${attempt + 1}次请求失败，${delay}ms后重试: ${error.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  /**
   * 记录性能步骤
   */
  private recordStep(result: ValidationResult, stepName: string, startTime: number): void {
    const duration = Date.now() - startTime;
    if (!result.performance) {
      result.performance = { startTime: 0, endTime: 0, duration: 0, steps: [] };
    }
    result.performance.steps.push({ name: stepName, duration });
    console.log(`📊 ${stepName} 耗时: ${duration}ms`);
  }

  /**
   * 完成验证结果
   */
  private finalizeResult(result: ValidationResult): void {
    if (result.performance) {
      result.performance.endTime = Date.now();
      result.performance.duration = result.performance.endTime - result.performance.startTime;

      const totalStepTime = result.performance.steps.reduce((sum, step) => sum + step.duration, 0);
      console.log(`📊 验证总耗时: ${result.performance.duration}ms (步骤: ${totalStepTime}ms)`);

      // 性能优化建议
      if (result.performance.duration > 10000) {
        result.warnings = result.warnings || [];
        result.warnings.push('⚠️ 验证耗时较长，建议检查网络连接');
      }
    }
  }

  /**
   * 缓存验证结果
   */
  private cacheValidation(config: any, result: ValidationResult): void {
    try {
      const cacheKey = this.generateCacheKey(config);
      const cacheData = {
        result: { ...result },
        timestamp: Date.now(),
        configHash: this.hashConfig(config)
      };

      localStorage.setItem(`wecom_validation_${cacheKey}`, JSON.stringify(cacheData));
      console.log('📦 验证结果已缓存');
    } catch (error) {
      console.warn('缓存验证结果失败:', error);
    }
  }

  /**
   * 获取缓存的验证结果
   */
  private getCachedValidation(config: any): any {
    try {
      const cacheKey = this.generateCacheKey(config);
      const cached = localStorage.getItem(`wecom_validation_${cacheKey}`);

      if (cached) {
        const cacheData = JSON.parse(cached);

        // 验证配置是否改变
        if (cacheData.configHash === this.hashConfig(config)) {
          return cacheData;
        }
      }
    } catch (error) {
      console.warn('获取缓存验证结果失败:', error);
    }

    return null;
  }

  /**
   * 检查缓存是否有效
   */
  private isCacheValid(cacheData: any): boolean {
    const cacheAge = Date.now() - cacheData.timestamp;
    const maxAge = 5 * 60 * 1000; // 5分钟缓存
    return cacheAge < maxAge;
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(config: any): string {
    const keyData = `${config.corpId}_${config.agentId}`;
    return btoa(keyData).substring(0, 16);
  }

  /**
   * 配置哈希
   */
  private hashConfig(config: any): string {
    const configStr = JSON.stringify({
      corpId: config.corpId,
      agentId: config.agentId,
      secret: config.secret?.substring(0, 8) // 只取密钥前8位
    });

    let hash = 0;
    for (let i = 0; i < configStr.length; i++) {
      const char = configStr.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }

    return hash.toString(36);
  }

  /**
   * 发送测试消息（支持腾讯云代理）
   */
  async sendTestMessage(config: any, testUserId: string, options: ValidationOptions = {}): Promise<ValidationResult> {
    const { useTencentProxy = false, enableRetry = true, maxRetries = 3 } = options;

    const result: ValidationResult = {
      success: false,
      details: [],
      errors: [],
      warnings: []
    };

    try {
      // 首先获取Token
      const tokenResponse = await this.requestWithRetry(() =>
        fetch('http://192.168.179.130:50033/api/wecom/validate-token', {
        method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          corpId: config.corpId,
          secret: config.secret,
            useTencentProxy: useTencentProxy
          }),
          signal: AbortSignal.timeout(10000)
        }), enableRetry, maxRetries
      );

      if (!tokenResponse.ok) {
        result.errors.push('❌ 无法获取Access Token');
        return result;
      }

      const tokenData = await tokenResponse.json();
      if (!tokenData.success) {
        result.errors.push(`❌ Token获取失败: ${tokenData.message}`);
        return result;
      }

      // 发送测试消息
      const messageData = {
        touser: testUserId,
        msgtype: 'text',
        agentid: config.agentId,
        text: {
          content: `这是一条来自消息分发系统的测试消息，发送时间: ${new Date().toLocaleString()}`
        }
      };

      let messageResult: any = null;
      let method = '';

      // 优先使用腾讯云代理
      if (useTencentProxy) {
        try {
          const proxyResponse = await this.requestWithRetry(() =>
            fetch('http://192.168.179.130:50033/api/wecom/send-message', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                accessToken: tokenData.accessToken,
                messageData: messageData,
                useTencentProxy: true
              }),
              signal: AbortSignal.timeout(12000)
            }), enableRetry, Math.min(maxRetries, 2)
          );

          if (proxyResponse.ok) {
            messageResult = await proxyResponse.json();
            method = '腾讯云代理';
          }
        } catch (proxyError: any) {
          console.warn('腾讯云代理发送消息失败，回退到原生API:', proxyError.message);
          result.warnings?.push('⚠️ 腾讯云代理发送失败，已自动回退到原生API');
        }
      }

      // 如果腾讯云代理失败或未启用，使用原生API
      if (!messageResult?.success) {
        try {
          const nativeResponse = await this.requestWithRetry(() =>
            fetch('http://192.168.179.130:50033/api/wecom/send-message', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                accessToken: tokenData.accessToken,
                messageData: messageData,
                useTencentProxy: false
              }),
              signal: AbortSignal.timeout(10000)
            }), enableRetry, maxRetries
          );

          if (nativeResponse.ok) {
            messageResult = await nativeResponse.json();
            method = method ? `${method} -> 原生API` : '原生API';
          }
        } catch (nativeError: any) {
          result.errors.push(`❌ 消息发送失败: ${nativeError.message}`);
          return result;
        }
      }

      if (messageResult?.success) {
        result.success = true;
        result.details.push(`✅ 测试消息发送成功 (${method})`);
        result.details.push(`✅ 消息ID: ${messageResult.msgId}`);
        result.details.push('✅ 企业微信配置完全正常');
      } else {
        const errorMsg = messageResult?.message || '未知错误';
        result.errors.push(`❌ 测试消息发送失败: ${errorMsg}`);

        // 智能错误处理
        if (errorMsg.includes('not allow to access from your ip')) {
          result.warnings?.push('⚠️ IP白名单限制：无法发送消息，但Token有效');
          result.warnings?.push('💡 建议：使用腾讯云代理服务绕过IP限制');

          if (!useTencentProxy) {
            result.warnings?.push('💡 提示：可尝试启用腾讯云代理选项重新测试');
          }
        } else if (errorMsg.includes('40014')) {
          result.errors.push('💡 错误40014: Access Token已过期，请重新验证');
        } else if (errorMsg.includes('60011')) {
          result.errors.push('💡 错误60011: 测试用户不在应用可见范围内');
        } else if (errorMsg.includes('60020')) {
          result.errors.push('💡 错误60020: 应用不存在或权限不足');
        }
      }

    } catch (error: any) {
      console.error('测试消息发送异常:', error);
      result.errors.push(`❌ 测试消息发送失败: ${error.message}`);

      if (error.name === 'AbortError') {
        result.errors.push('💡 请求超时，请检查网络连接或稍后重试');
      }
    }

    return result;
  }
}

// 验证选项接口
export interface ValidationOptions {
  useThirdParty?: boolean;
  useTencentProxy?: boolean;
  enableRetry?: boolean;
  maxRetries?: number;
  enableCache?: boolean;
}

// 性能数据接口
export interface PerformanceData {
  startTime: number;
  endTime: number;
  duration: number;
  steps: Array<{
    name: string;
    duration: number;
  }>;
}

// 验证结果接口
export interface ValidationResult {
  success: boolean;
  details: string[];
  errors: string[];
  warnings?: string[];
  performance?: PerformanceData;
}

// 导出单例实例
export const wecomValidationService = WecomValidationService.getInstance();
