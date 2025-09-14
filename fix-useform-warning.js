#!/usr/bin/env node

/**
 * 修复 useForm 警告的脚本
 * 解决 "Instance created by useForm is not connected to any Form element" 警告
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 开始修复 useForm 警告问题...');

const filePath = path.join(__dirname, 'frontend/src/pages/channel-management/components/EnhancedChannelForm.tsx');

if (!fs.existsSync(filePath)) {
  console.error('❌ 找不到文件:', filePath);
  process.exit(1);
}

let content = fs.readFileSync(filePath, 'utf8');

// 1. 添加表单挂载状态
const oldStateDeclaration = `  const [form] = Form.useForm();
  const [configForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [formsInitialized, setFormsInitialized] = useState(false);`;

const newStateDeclaration = `  const [form] = Form.useForm();
  const [configForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [formsInitialized, setFormsInitialized] = useState(false);
  const [formMounted, setFormMounted] = useState(false);`;

if (content.includes(oldStateDeclaration)) {
  content = content.replace(oldStateDeclaration, newStateDeclaration);
  console.log('✅ 添加表单挂载状态');
}

// 2. 修改表单初始化逻辑
const oldFormInitEffect = `  // 确保表单实例正确初始化
  useEffect(() => {
    if (form && configForm) {
      setFormsInitialized(true);
      console.log('✅ 表单实例初始化完成');
    }
  }, [form, configForm]);`;

const newFormInitEffect = `  // 确保表单实例正确初始化
  useEffect(() => {
    if (form && configForm) {
      setFormsInitialized(true);
      console.log('✅ 表单实例初始化完成');
    }
  }, [form, configForm]);

  // 监听表单挂载状态
  useEffect(() => {
    if (visible) {
      // 延迟设置挂载状态，确保 DOM 完全渲染
      const timer = setTimeout(() => {
        setFormMounted(true);
        console.log('✅ 表单已挂载到 DOM');
      }, 100);
      
      return () => {
        clearTimeout(timer);
        setFormMounted(false);
      };
    } else {
      setFormMounted(false);
    }
  }, [visible]);`;

if (content.includes(oldFormInitEffect)) {
  content = content.replace(oldFormInitEffect, newFormInitEffect);
  console.log('✅ 修改表单初始化逻辑');
}

// 3. 修改主初始化 useEffect 的条件
const oldMainUseEffectCondition = `  // 初始化表单
  useEffect(() => {
    if (visible && formsInitialized) {`;

const newMainUseEffectCondition = `  // 初始化表单
  useEffect(() => {
    if (visible && formsInitialized && formMounted) {`;

if (content.includes(oldMainUseEffectCondition)) {
  content = content.replace(oldMainUseEffectCondition, newMainUseEffectCondition);
  console.log('✅ 修改主初始化条件');
}

// 4. 更新依赖数组
const oldDependencyArray = `  }, [visible, channel, form, configForm, formsInitialized]);`;

const newDependencyArray = `  }, [visible, channel, form, configForm, formsInitialized, formMounted]);`;

if (content.includes(oldDependencyArray)) {
  content = content.replace(oldDependencyArray, newDependencyArray);
  console.log('✅ 更新依赖数组');
}

// 5. 添加表单连接检查函数
const formConnectionCheck = `
  // 检查表单连接状态
  const checkFormConnection = () => {
    const formConnected = form && form.getFieldsValue;
    const configFormConnected = configForm && configForm.getFieldsValue;
    
    console.log('🔍 表单连接状态检查:', {
      formConnected: !!formConnected,
      configFormConnected: !!configFormConnected,
      formsInitialized,
      formMounted,
      visible
    });
    
    return formConnected && configFormConnected && formsInitialized && formMounted;
  };`;

// 在验证函数之前插入
const validateFunctionStart = `  // 企业微信配置验证函数`;
if (content.includes(validateFunctionStart)) {
  const insertIndex = content.indexOf(validateFunctionStart);
  content = content.slice(0, insertIndex) + formConnectionCheck + '\n\n  ' + content.slice(insertIndex);
  console.log('✅ 添加表单连接检查函数');
}

// 6. 修改验证函数中的表单检查
const oldValidationCheck = `      // 确保表单已经初始化
      if (!configForm || !formsInitialized) {
        console.log('⚠️ 表单未初始化，等待初始化完成...');
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (!configForm) {
          console.error('❌ 配置表单未初始化');
          message.error('表单未初始化，请重试');
          return;
        }
      }`;

const newValidationCheck = `      // 检查表单连接状态
      if (!checkFormConnection()) {
        console.log('❌ 表单未正确连接，等待重试...');
        await new Promise(resolve => setTimeout(resolve, 300));
        
        if (!checkFormConnection()) {
          message.error('表单未正确初始化，请重试');
          return;
        }
      }`;

if (content.includes(oldValidationCheck)) {
  content = content.replace(oldValidationCheck, newValidationCheck);
  console.log('✅ 修改验证函数中的表单检查');
}

// 7. 修改发送测试消息函数中的表单检查
const oldSendTestCheck = `      // 确保表单已经初始化
      if (!configForm || !formsInitialized) {
        console.log('⚠️ 表单未初始化，等待初始化完成...');
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (!configForm) {
          console.error('配置表单未初始化');
          message.error('表单未初始化，请重试');
          return;
        }
      }`;

const newSendTestCheck = `      // 检查表单连接状态
      if (!checkFormConnection()) {
        console.log('❌ 表单未正确连接，等待重试...');
        await new Promise(resolve => setTimeout(resolve, 300));
        
        if (!checkFormConnection()) {
          message.error('表单未正确初始化，请重试');
          return;
        }
      }`;

if (content.includes(oldSendTestCheck)) {
  content = content.replace(oldSendTestCheck, newSendTestCheck);
  console.log('✅ 修改发送测试消息函数中的表单检查');
}

// 保存修改后的文件
fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ 修复完成！');

console.log('\n📋 修复总结:');
console.log('1. ✅ 添加了表单挂载状态 (formMounted)');
console.log('2. ✅ 改进了表单初始化逻辑');
console.log('3. ✅ 添加了表单连接状态检查');
console.log('4. ✅ 在验证函数中使用更严格的状态检查');
console.log('5. ✅ 增加了延迟确保 DOM 完全渲染');

console.log('\n🚀 下一步:');
console.log('1. 重启前端服务');
console.log('2. 测试企业微信通道配置');
console.log('3. 检查控制台是否还有 useForm 警告');
