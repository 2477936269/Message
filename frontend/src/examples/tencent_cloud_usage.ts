import { WecomValidationService } from '../pages/channel-management/components/WecomValidationService';

/**
 * 腾讯云企业微信服务使用示例
 */
export class TencentCloudUsageExample {
  
  /**
   * 使用腾讯云服务验证企业微信配置
   */
  static async validateWithTencentCloud() {
    console.log('🚀 使用腾讯云企业微信服务验证配置');
    
    const service = WecomValidationService.getInstance();
    
    const config = {
      corpId: 'wwe9388780dfbe5fab',
      secret: 'UTPNJaipvvAQqo7GzN_b21kRSBmepi12FnDQ846b46I',
      agentId: '1000002'
    };
    
    try {
      // 使用腾讯云服务验证
      const result = await service.validateWecomConfig(config, { useTencentProxy: true });
      
      if (result.success) {
        console.log('✅ 腾讯云服务验证成功！');
        result.details.forEach(detail => console.log(detail));
      } else {
        console.log('❌ 腾讯云服务验证失败！');
        result.errors.forEach(error => console.log(error));
      }
      
      return result;
      
    } catch (error) {
      console.error('腾讯云服务验证异常:', error);
      throw error;
    }
  }
  
  /**
   * 发送测试消息（使用腾讯云服务）
   */
  static async sendTestMessageWithTencentCloud() {
    console.log('📤 使用腾讯云服务发送测试消息');
    
    try {
      const response = await fetch('http://192.168.179.130:50033/api/wecom/send-test-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          corpId: 'wwe9388780dfbe5fab',
          secret: 'UTPNJaipvvAQqo7GzN_b21kRSBmepi12FnDQ846b46I',
          agentId: '1000002',
          userId: 'test',
          message: {
            type: 'text',
            content: '这是一条通过腾讯云企业微信服务发送的测试消息'
          },
          useThirdParty: true  // 启用腾讯云服务
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          console.log('✅ 消息发送成功！');
          console.log('消息ID:', data.msgid);
        } else {
          console.log('❌ 消息发送失败:', data.message);
        }
        return data;
      } else {
        console.log('❌ HTTP请求失败:', response.status);
        return null;
      }
      
    } catch (error) {
      console.error('发送消息异常:', error);
      throw error;
    }
  }
  
  /**
   * 完整的腾讯云服务测试流程
   */
  static async runFullTest() {
    console.log('🧪 开始腾讯云企业微信服务完整测试\n');
    
    try {
      // 1. 验证配置
      console.log('📋 步骤1: 验证配置');
      const validationResult = await this.validateWithTencentCloud();
      
      if (!validationResult.success) {
        console.log('❌ 配置验证失败，停止测试');
        return;
      }
      
      // 2. 发送测试消息
      console.log('\n📋 步骤2: 发送测试消息');
      const messageResult = await this.sendTestMessageWithTencentCloud();
      
      if (messageResult && messageResult.success) {
        console.log('\n🎉 腾讯云企业微信服务测试完成！');
        console.log('✅ 所有功能正常工作');
      } else {
        console.log('\n❌ 消息发送测试失败');
      }
      
    } catch (error) {
      console.error('测试过程中发生错误:', error);
    }
  }
}

// 使用示例
// TencentCloudUsageExample.runFullTest();

