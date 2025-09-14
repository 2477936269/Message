module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 12,
    sourceType: 'module',
    // 添加 TypeScript 解析选项
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
  plugins: [
    'react',
    '@typescript-eslint',
    'react-hooks',
  ],
  rules: {
    // 模板字符串表达式警告
    'prefer-template': 'off',
    
    // 未使用变量 - 更宽松的配置
    '@typescript-eslint/no-unused-vars': ['warn', { 
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      ignoreRestSiblings: true,
      caughtErrorsIgnorePattern: '^_',
    }],
    'no-unused-vars': 'off', // 关闭基础规则，使用TypeScript版本
    
    // React相关
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react-hooks/exhaustive-deps': 'warn', // 改为警告级别
    'react/no-unescaped-entities': 'off', // 关闭转义实体规则
    
    // 代码风格 - 简化规则避免冲突
    'quotes': ['error', 'single'],
    'semi': ['error', 'always'],
    'no-trailing-spaces': 'error',
    
    // TypeScript - 关闭一些过于严格的规则
    '@typescript-eslint/no-explicit-any': 'off', // 允许使用 any
    '@typescript-eslint/prefer-const': 'off', // 关闭 prefer-const 规则
    '@typescript-eslint/no-inferrable-types': 'off', // 允许显式类型注解
    '@typescript-eslint/no-non-null-assertion': 'off', // 允许非空断言
    '@typescript-eslint/no-empty-function': 'off', // 允许空函数
    '@typescript-eslint/no-empty-interface': 'off', // 允许空接口
    '@typescript-eslint/no-var-requires': 'off', // 允许 require 语句
    '@typescript-eslint/ban-types': 'off', // 允许 Function 类型
    '@typescript-eslint/no-empty-pattern': 'off', // 允许空对象模式
    
    // 全局变量
    'no-undef': 'off', // 关闭基础规则，TypeScript会处理
    
    // 其他规则 - 更宽松的配置
    'no-console': 'off', // 允许 console 语句
    'no-debugger': 'warn',
    'no-empty-pattern': 'off', // 允许空对象模式
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  globals: {
    React: 'readonly',
    NodeJS: 'readonly',
  },
  // 添加忽略文件
  ignorePatterns: [
    'node_modules/',
    'build/',
    'dist/',
    '*.config.js',
    '*.config.ts',
  ],
};
