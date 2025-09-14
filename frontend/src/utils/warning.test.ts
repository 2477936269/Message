import {
  warning,
  error,
  info,
  debug,
  performanceWarning,
  componentWarning,
  apiWarning,
  formWarning,
  addWarningFn
} from './warning';

// 模拟console方法
const originalConsole = {
  error: console.error,
  warn: console.warn,
  info: console.info,
  log: console.log
};

describe('Warning Utils', () => {
  let mockConsole: any;

  beforeEach(() => {
    // 重置环境变量
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    // 模拟console方法
    mockConsole = {
      error: jest.fn(),
      warn: jest.fn(),
      info: jest.fn(),
      log: jest.fn()
    };

    Object.assign(console, mockConsole);
  });

  afterEach(() => {
    // 恢复原始console方法
    Object.assign(console, originalConsole);
  });

  describe('warning', () => {
    it('应该在开发环境中显示警告', () => {
      warning(false, '测试警告消息');
      expect(mockConsole.error).toHaveBeenCalledWith('Warning: 测试警告消息');
    });

    it('当valid为true时不应该显示警告', () => {
      warning(true, '测试警告消息');
      expect(mockConsole.error).not.toHaveBeenCalled();
    });

    it('在生产环境中不应该显示警告', () => {
      process.env.NODE_ENV = 'production';
      warning(false, '测试警告消息');
      expect(mockConsole.error).not.toHaveBeenCalled();
    });
  });

  describe('error', () => {
    it('应该在开发环境中显示错误', () => {
      error(false, '测试错误消息');
      expect(mockConsole.error).toHaveBeenCalledWith('Error: 测试错误消息');
    });

    it('当valid为true时不应该显示错误', () => {
      error(true, '测试错误消息');
      expect(mockConsole.error).not.toHaveBeenCalled();
    });
  });

  describe('info', () => {
    it('应该在开发环境中显示信息', () => {
      info(false, '测试信息消息');
      expect(mockConsole.info).toHaveBeenCalledWith('Info: 测试信息消息');
    });

    it('当valid为true时不应该显示信息', () => {
      info(true, '测试信息消息');
      expect(mockConsole.info).not.toHaveBeenCalled();
    });
  });

  describe('debug', () => {
    it('应该在开发环境中显示调试信息', () => {
      debug('测试调试消息');
      expect(mockConsole.log).toHaveBeenCalledWith('Debug: 测试调试消息');
    });

    it('应该显示调试数据', () => {
      const testData = { key: 'value' };
      debug('测试调试消息', testData);
      expect(mockConsole.log).toHaveBeenCalledWith('Debug: 测试调试消息', testData);
    });
  });

  describe('performanceWarning', () => {
    it('应该在开发环境中显示性能警告', () => {
      performanceWarning(false, '测试性能警告');
      expect(mockConsole.warn).toHaveBeenCalledWith('Performance Warning: 测试性能警告');
    });

    it('当condition为true时不应该显示性能警告', () => {
      performanceWarning(true, '测试性能警告');
      expect(mockConsole.warn).not.toHaveBeenCalled();
    });
  });

  describe('componentWarning', () => {
    it('应该显示组件警告', () => {
      componentWarning('TestComponent', '组件警告消息');
      expect(mockConsole.error).toHaveBeenCalledWith('Warning: [TestComponent] 组件警告消息');
    });
  });

  describe('apiWarning', () => {
    it('应该显示API警告', () => {
      apiWarning('TestAPI', 'API警告消息');
      expect(mockConsole.error).toHaveBeenCalledWith('Warning: [API: TestAPI] API警告消息');
    });
  });

  describe('formWarning', () => {
    it('应该显示表单警告', () => {
      formWarning('testField', '表单警告消息');
      expect(mockConsole.error).toHaveBeenCalledWith('Warning: [Form: testField] 表单警告消息');
    });
  });

  describe('addWarningFn', () => {
    it('应该添加预处理函数', () => {
      const preProcessFn = jest.fn((msg: string) => `处理后的: ${msg}`);
      addWarningFn(preProcessFn);

      warning(false, '原始消息');

      expect(preProcessFn).toHaveBeenCalledWith('原始消息', 'warning');
      expect(mockConsole.error).toHaveBeenCalledWith('Warning: 处理后的: 原始消息');
    });

    it('应该支持多个预处理函数', () => {
      const fn1 = jest.fn((msg: string) => `[FN1] ${msg}`);
      const fn2 = jest.fn((msg: string) => `[FN2] ${msg}`);

      addWarningFn(fn1);
      addWarningFn(fn2);

      warning(false, '原始消息');

      expect(fn1).toHaveBeenCalledWith('原始消息', 'warning');
      expect(fn2).toHaveBeenCalledWith('[FN1] 原始消息', 'warning');
      expect(mockConsole.error).toHaveBeenCalledWith('Warning: [FN2] [FN1] 原始消息');
    });
  });
});

// 实际使用示例测试
describe('Warning Utils Usage Examples', () => {
  let mockConsole: any;

  beforeEach(() => {
    process.env.NODE_ENV = 'development';
    mockConsole = {
      error: jest.fn(),
      warn: jest.fn(),
      info: jest.fn(),
      log: jest.fn()
    };
    Object.assign(console, mockConsole);
  });

  afterEach(() => {
    Object.assign(console, originalConsole);
  });

  it('应该验证通道配置', () => {
    const config = {
      configName: '',
      supplier: '阿里云',
      apiUrl: 'https://api.example.com',
      apiMethod: 'POST'
    };

    warning(!config.configName, '配置名称不能为空');
    warning(!config.supplier, '供应商不能为空');
    warning(!config.apiUrl, 'API地址不能为空');

    expect(mockConsole.error).toHaveBeenCalledWith('Warning: 配置名称不能为空');
    expect(mockConsole.error).not.toHaveBeenCalledWith('Warning: 供应商不能为空');
    expect(mockConsole.error).not.toHaveBeenCalledWith('Warning: API地址不能为空');
  });

  it('应该验证API配置', () => {
    const apiConfig = {
      url: '',
      method: 'POST'
    };

    if (!apiConfig.url) apiWarning('ChannelConfig', 'API地址不能为空');
    if (!apiConfig.method) apiWarning('ChannelConfig', 'API方法不能为空');

    expect(mockConsole.error).toHaveBeenCalledWith('Warning: [API: ChannelConfig] API地址不能为空');
    expect(mockConsole.error).not.toHaveBeenCalledWith('Warning: [API: ChannelConfig] API方法不能为空');
  });

  it('应该验证表单数据', () => {
    const formData = {
      configName: '测试配置',
      supplier: '',
      apiUrl: 'https://api.example.com',
      apiMethod: 'GET'
    };

    if (!formData.configName) formWarning('configName', '配置名称不能为空');
    if (!formData.supplier) formWarning('supplier', '供应商不能为空');

    expect(mockConsole.error).not.toHaveBeenCalledWith('Warning: [Form: configName] 配置名称不能为空');
    expect(mockConsole.error).toHaveBeenCalledWith('Warning: [Form: supplier] 供应商不能为空');
  });
});
