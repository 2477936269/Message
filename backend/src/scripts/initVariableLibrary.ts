import VariableLibraryService from '../services/variableLibraryService';

type Pool = any;

// 初始化变量库数据
const initVariableLibrary = async (pool: Pool) => {
  const variableService = new VariableLibraryService(pool);

  const initialVariables = [
    // 系统基础变量
    {
      variable_name: 'timestamp',
      source_fields: ['timestamp', 'time', 'created_at', 'send_time'],
      description: '消息发送时间戳',
      data_type: 'date' as const,
      example_value: '2024-01-15T10:30:00Z',
      related_types: ['系统通知', '订单消息', '会员消息'],
      category: 'system',
      is_system: true
    },
    {
      variable_name: 'messageId',
      source_fields: ['message_id', 'id', 'msg_id', 'uuid'],
      description: '消息唯一标识',
      data_type: 'string' as const,
      example_value: 'msg_1234567890',
      related_types: ['系统通知', '订单消息', '会员消息'],
      category: 'system',
      is_system: true
    },
    {
      variable_name: 'channel',
      source_fields: ['channel', 'channel_type', 'send_channel'],
      description: '发送渠道',
      data_type: 'string' as const,
      example_value: 'sms',
      related_types: ['系统通知', '订单消息', '会员消息'],
      category: 'system',
      is_system: true
    },

    // 用户相关变量
    {
      variable_name: 'userName',
      source_fields: ['username', 'user_name', 'nickname', 'name', 'real_name'],
      description: '用户姓名',
      data_type: 'string' as const,
      example_value: '张三',
      related_types: ['订单消息', '会员消息', '系统通知'],
      category: 'user',
      is_system: false
    },
    {
      variable_name: 'userId',
      source_fields: ['user_id', 'uid', 'customer_id', 'member_id'],
      description: '用户ID',
      data_type: 'string' as const,
      example_value: 'user_123456',
      related_types: ['订单消息', '会员消息', '系统通知'],
      category: 'user',
      is_system: false
    },
    {
      variable_name: 'phone',
      source_fields: ['phone', 'mobile', 'phone_number', 'tel'],
      description: '手机号码',
      data_type: 'string' as const,
      example_value: '13800138000',
      related_types: ['订单消息', '会员消息', '验证码消息'],
      category: 'user',
      is_system: false
    },
    {
      variable_name: 'email',
      source_fields: ['email', 'mail', 'email_address'],
      description: '邮箱地址',
      data_type: 'string' as const,
      example_value: 'user@example.com',
      related_types: ['订单消息', '会员消息', '系统通知'],
      category: 'user',
      is_system: false
    },

    // 订单相关变量
    {
      variable_name: 'orderNo',
      source_fields: ['order_no', 'order_number', 'order_id', 'order_code'],
      description: '订单号',
      data_type: 'string' as const,
      example_value: 'ORD202401150001',
      related_types: ['订单消息'],
      category: 'order',
      is_system: false
    },
    {
      variable_name: 'amount',
      source_fields: ['amount', 'total_amount', 'price', 'money'],
      description: '订单金额',
      data_type: 'number' as const,
      example_value: '99.99',
      related_types: ['订单消息'],
      category: 'order',
      is_system: false
    },
    {
      variable_name: 'goodsName',
      source_fields: ['goods_name', 'product_name', 'item_name', 'product'],
      description: '商品名称',
      data_type: 'string' as const,
      example_value: 'iPhone 15 Pro',
      related_types: ['订单消息'],
      category: 'order',
      is_system: false
    },
    {
      variable_name: 'orderStatus',
      source_fields: ['order_status', 'status', 'state'],
      description: '订单状态',
      data_type: 'string' as const,
      example_value: '已发货',
      related_types: ['订单消息'],
      category: 'order',
      is_system: false
    },

    // 验证码相关变量
    {
      variable_name: 'verificationCode',
      source_fields: ['verification_code', 'code', 'verify_code', 'otp'],
      description: '验证码',
      data_type: 'string' as const,
      example_value: '123456',
      related_types: ['验证码消息'],
      category: 'custom',
      is_system: false
    },
    {
      variable_name: 'expireTime',
      source_fields: ['expire_time', 'expires_at', 'valid_until'],
      description: '过期时间',
      data_type: 'date' as const,
      example_value: '2024-01-15T11:30:00Z',
      related_types: ['验证码消息', '订单消息'],
      category: 'custom',
      is_system: false
    },

    // 通用变量
    {
      variable_name: 'content',
      source_fields: ['content', 'message', 'text', 'msg_content'],
      description: '消息内容',
      data_type: 'string' as const,
      example_value: '您的订单已发货',
      related_types: ['订单消息', '会员消息', '系统通知'],
      category: 'custom',
      is_system: false
    },
    {
      variable_name: 'messageType',
      source_fields: ['message_type', 'type', 'msg_type', 'category'],
      description: '消息类型',
      data_type: 'string' as const,
      example_value: '订单通知',
      related_types: ['订单消息', '会员消息', '系统通知'],
      category: 'custom',
      is_system: false
    },
    {
      variable_name: 'extraInfo',
      source_fields: ['extra_info', 'additional_info', 'remark', 'note'],
      description: '额外信息',
      data_type: 'string' as const,
      example_value: '如有疑问请联系客服',
      related_types: ['订单消息', '会员消息', '系统通知'],
      category: 'custom',
      is_system: false
    }
  ];

  console.log('开始初始化变量库...');

  for (const variableData of initialVariables) {
    try {
      await variableService.createVariable(variableData);
      console.log(`✅ 创建变量: ${variableData.variable_name}`);
    } catch (error: any) {
      if (error.message.includes('duplicate key')) {
        console.log(`⚠️ 变量已存在: ${variableData.variable_name}`);
      } else {
        console.error(`❌ 创建变量失败: ${variableData.variable_name}`, error.message);
      }
    }
  }

  console.log('变量库初始化完成！');
};

export default initVariableLibrary;
