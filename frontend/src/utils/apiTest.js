import ApiService from '../service/apiService';
import ChannelService from '../service/channelService';

// API测试配置
const apiTests = [
  {
    name: '通道列表API',
    test: async () => {
      const response = await ChannelService.getChannels({ pageSize: 5 });
      return {
        success: response && response.list,
        data: response,
        message: response ? `获取到 ${response.list.length} 条通道数据` : '获取失败'
      };
    }
  },
  {
    name: '收费通道API',
    test: async () => {
      const response = await ChannelService.getCostChannels();
      return {
        success: response && response.list,
        data: response,
        message: response ? `获取到 ${response.list.length} 条收费通道数据` : '获取失败'
      };
    }
  },
  {
    name: '费用记录API',
    test: async () => {
      const response = await ApiService.get('/channel-cost-records/query?pageSize=5');
      return {
        success: response && response.code === 200,
        data: response,
        message: response ? `获取到 ${response.data.list.length} 条费用记录` : '获取失败'
      };
    }
  },
  {
    name: 'Prisma通道API',
    test: async () => {
      const response = await ApiService.get('/prisma/channels/query?pageNum=1&pageSize=5');
      return {
        success: response && response.code === 200,
        data: response,
        message: response ? `获取到 ${response.data.list.length} 条Prisma通道数据` : '获取失败'
      };
    }
  }
];

export async function runApiTests() {
  console.log('🚀 开始前端API测试...');
  
  const results = [];
  
  for (const test of apiTests) {
    try {
      console.log(`\n🔍 测试: ${test.name}`);
      const result = await test.test();
      
      if (result.success) {
        console.log(`✅ 成功: ${result.message}`);
      } else {
        console.log(`❌ 失败: ${result.message}`);
      }
      
      results.push({
        name: test.name,
        success: result.success,
        message: result.message,
        data: result.data
      });
      
    } catch (error) {
      console.log(`❌ 异常: ${error.message}`);
      results.push({
        name: test.name,
        success: false,
        message: error.message,
        error: error
      });
    }
  }
  
  // 总结报告
  console.log('\n📊 前端API测试总结');
  console.log('='.repeat(40));
  
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(`✅ 成功: ${successCount}/${totalCount}`);
  console.log(`❌ 失败: ${totalCount - successCount}/${totalCount}`);
  
  if (totalCount - successCount > 0) {
    console.log('\n❌ 失败的API:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`   - ${r.name}: ${r.message}`);
    });
  }
  
  return results;
}

// 导出测试函数供开发时使用
export default runApiTests;
