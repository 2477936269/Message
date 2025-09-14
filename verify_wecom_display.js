/**
 * 验证企业微信通道在前端的显示情况
 */

const axios = require('axios');

// 测试配置
const BACKEND_URL = 'http://localhost:50033';
const FRONTEND_URL = 'http://localhost:30033';

/**
 * 验证企业微信通道数据
 */
async function verifyWecomChannel() {
    console.log('\n🔍 验证企业微信通道数据...');
    
    try {
        const response = await axios.get(`${BACKEND_URL}/api/channel/query`, {
            params: { pageNum: 1, pageSize: 10, type: 'wecom' }
        });

        if (response.data.code === 200) {
            const channels = response.data.data.list;
            console.log(`✅ 后端查询成功，找到 ${channels.length} 个企业微信通道`);
            
            if (channels.length > 0) {
                const wecomChannel = channels[0];
                console.log('\n📋 企业微信通道详情:');
                console.log(`   通道ID: ${wecomChannel.id}`);
                console.log(`   通道名称: ${wecomChannel.name}`);
                console.log(`   通道类型: ${wecomChannel.type}`);
                console.log(`   供应商: ${wecomChannel.vendor}`);
                console.log(`   状态: ${wecomChannel.status}`);
                console.log(`   月度使用量: ${wecomChannel.monthlyUsageCount} 条`);
                
                if (wecomChannel.config) {
                    console.log('\n🔧 企业微信配置详情:');
                    console.log(`   企业ID: ${wecomChannel.config.corpId}`);
                    console.log(`   应用ID: ${wecomChannel.config.agentId}`);
                    console.log(`   应用密钥: ${wecomChannel.config.secret ? '已配置' : '未配置'}`);
                    console.log(`   安全模式: ${wecomChannel.config.safe}`);
                    console.log(`   重复检查: ${wecomChannel.config.enableDuplicateCheck}`);
                    console.log(`   检查间隔: ${wecomChannel.config.duplicateCheckInterval}秒`);
                    console.log(`   安全级别: ${wecomChannel.config.securityLevel}`);
                    console.log(`   支持消息类型: ${wecomChannel.config.supportedMessageTypes?.join(', ')}`);
                    console.log(`   Token: ${wecomChannel.config.token ? '已配置' : '未配置'}`);
                    console.log(`   EncodingAESKey: ${wecomChannel.config.encodingAESKey ? '已配置' : '未配置'}`);
                    
                    return {
                        success: true,
                        channel: wecomChannel,
                        config: wecomChannel.config
                    };
                } else {
                    console.log('\n❌ 企业微信通道没有配置数据');
                    return { success: false, error: '没有配置数据' };
                }
            } else {
                console.log('\n❌ 没有找到企业微信通道');
                return { success: false, error: '没有找到企业微信通道' };
            }
        } else {
            console.log('❌ 查询失败:', response.data.message);
            return { success: false, error: response.data.message };
        }
    } catch (error) {
        console.error('❌ 查询异常:', error.message);
        return { success: false, error: error.message };
    }
}

/**
 * 验证前端服务状态
 */
async function verifyFrontendStatus() {
    console.log('\n🌐 验证前端服务状态...');
    
    try {
        const response = await axios.get(`${FRONTEND_URL}`, {
            timeout: 5000
        });
        
        if (response.status === 200) {
            console.log('✅ 前端服务正常运行');
            console.log(`   服务地址: ${FRONTEND_URL}`);
            return true;
        } else {
            console.log('❌ 前端服务响应异常:', response.status);
            return false;
        }
    } catch (error) {
        console.error('❌ 前端服务连接失败:', error.message);
        return false;
    }
}

/**
 * 生成前端访问指南
 */
function generateAccessGuide() {
    console.log('\n📖 前端访问指南:');
    console.log('=' .repeat(60));
    console.log('🔧 步骤1: 打开浏览器');
    console.log(`   访问地址: ${FRONTEND_URL}`);
    console.log('');
    console.log('🔧 步骤2: 进入通道管理页面');
    console.log('   1. 点击左侧菜单的"通道管理"');
    console.log('   2. 或者直接访问: http://localhost:30033/channel-management');
    console.log('');
    console.log('🔧 步骤3: 查看企业微信通道');
    console.log('   1. 页面应该显示所有通道的列表');
    console.log('   2. 查找类型为"企业微信"的通道');
    console.log('   3. 通道名称应该是"企业微信通知通道"');
    console.log('   4. 供应商应该是"腾讯"');
    console.log('   5. 状态应该是"正常"');
    console.log('');
    console.log('🔧 步骤4: 筛选企业微信通道');
    console.log('   1. 在页面顶部的搜索区域');
    console.log('   2. 找到"通道类型"下拉框');
    console.log('   3. 选择"企业微信"');
    console.log('   4. 点击"搜索"按钮');
    console.log('   5. 应该只显示企业微信通道');
    console.log('');
    console.log('🔧 步骤5: 查看详细配置');
    console.log('   1. 在企业微信通道行点击"编辑"按钮');
    console.log('   2. 在弹出的表单中切换到"详细配置"标签页');
    console.log('   3. 应该看到企业微信专用的配置项');
    console.log('   4. 不应该看到通用的"参数配置"组件');
    console.log('');
    console.log('🎯 预期看到的企业微信配置:');
    console.log('   - 企业ID: ww1234567890abcdef');
    console.log('   - 应用ID: 1000001');
    console.log('   - 应用密钥: [已配置]');
    console.log('   - 安全模式: 0（普通消息）');
    console.log('   - 重复检查: 1（开启）');
    console.log('   - 检查间隔: 1800秒');
    console.log('   - 安全级别: plain');
    console.log('   - 支持消息类型: text, markdown, textcard');
    console.log('   - Token: wechat_token_123');
    console.log('   - EncodingAESKey: [已配置]');
}

/**
 * 生成故障排查指南
 */
function generateTroubleshootingGuide() {
    console.log('\n🔍 故障排查指南:');
    console.log('=' .repeat(60));
    console.log('如果看不到企业微信通道:');
    console.log('');
    console.log('1. 检查浏览器缓存:');
    console.log('   - 按 Ctrl+Shift+R 强制刷新页面');
    console.log('   - 或者打开开发者工具，右键刷新按钮选择"清空缓存并硬性重新加载"');
    console.log('');
    console.log('2. 检查浏览器控制台:');
    console.log('   - 按 F12 打开开发者工具');
    console.log('   - 查看 Console 标签页是否有错误信息');
    console.log('   - 查看 Network 标签页是否有API请求失败');
    console.log('');
    console.log('3. 验证后端数据:');
    console.log('   - 访问: http://localhost:50033/api/channel/query?type=wecom');
    console.log('   - 确认返回了企业微信通道数据');
    console.log('');
    console.log('4. 检查前端服务:');
    console.log('   - 确认前端服务正常运行在端口30033');
    console.log('   - 确认后端服务正常运行在端口50033');
    console.log('');
    console.log('5. 检查网络连接:');
    console.log('   - 确认前端能正常访问后端API');
    console.log('   - 检查是否有防火墙或代理阻止请求');
}

/**
 * 主验证函数
 */
async function runVerification() {
    console.log('🚀 开始验证企业微信通道显示情况...');
    console.log('=' .repeat(60));
    
    try {
        // 验证企业微信通道数据
        const wecomResult = await verifyWecomChannel();
        
        // 验证前端服务状态
        const frontendResult = await verifyFrontendStatus();
        
        console.log('\n' + '=' .repeat(60));
        console.log('📊 验证结果汇总:');
        console.log(`   企业微信通道数据: ${wecomResult.success ? '✅ 正常' : '❌ 异常'}`);
        console.log(`   前端服务状态: ${frontendResult ? '✅ 正常' : '❌ 异常'}`);
        
        const allPassed = wecomResult.success && frontendResult;
        console.log(`\n🎉 验证${allPassed ? '全部通过' : '部分失败'}！`);
        
        if (allPassed) {
            console.log('\n✅ 企业微信通道数据完整，前端服务正常！');
            generateAccessGuide();
        } else {
            console.log('\n❌ 存在问题，请检查以下内容:');
            if (!wecomResult.success) {
                console.log(`   - 企业微信通道数据问题: ${wecomResult.error}`);
            }
            if (!frontendResult) {
                console.log('   - 前端服务连接问题');
            }
            generateTroubleshootingGuide();
        }
        
    } catch (error) {
        console.error('\n❌ 验证过程中发生错误:', error.message);
    }
}

// 运行验证
if (require.main === module) {
    runVerification();
}

module.exports = {
    verifyWecomChannel,
    verifyFrontendStatus,
    generateAccessGuide,
    generateTroubleshootingGuide,
    runVerification
};




