import { MessageTemplate } from '../../../service/templateService';

// 模板内容类型定义
interface TemplateContent {
  sms?: string;
  email?: string;
  wechat?: {
    title: string;
    content: string;
    url: string;
  };
  wecom?: {
    title: string;
    content: string;
    url: string;
  };
  dingtalk?: {
    title: string;
    content: string;
    url: string;
  };
  title?: string;
  content?: string;
  sender?: string;
  signature?: string;
  recipient?: string;
  url?: string;
}

// 模板变量类型定义
interface TemplateVariable {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  desc: string;
}

// 扩展的模板接口
interface ExtendedMessageTemplate extends Omit<MessageTemplate, 'template_content' | 'template_variables'> {
  template_content: TemplateContent;
  template_variables: TemplateVariable[];
}

// 模板示例数据
export const templateExamples: ExtendedMessageTemplate[] = [
  {
    template_id: 'example_1',
    template_name: '订单确认通知',
    template_type: 'sms',
    applicable_scenario: '电商订单确认',
    template_status: 'enabled',
    template_content: {
      sms: '【${signature}】尊敬的${user_name}，您的订单${order_id}已确认，订单金额${order_amount}元，预计${delivery_time}发货。如有疑问请联系客服。详情链接：${url}',
      signature: '${signature}',
      sender: '${sender}'
    },
    template_variables: [
      { name: 'user_name', type: 'string', desc: '用户姓名' },
      { name: 'order_id', type: 'string', desc: '订单编号' },
      { name: 'order_amount', type: 'number', desc: '订单金额' },
      { name: 'delivery_time', type: 'date', desc: '发货时间' },
      { name: 'signature', type: 'string', desc: '短信签名' },
      { name: 'url', type: 'string', desc: '详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_2',
    template_name: '验证码发送',
    template_type: 'sms',
    applicable_scenario: '用户注册/登录验证',
    template_status: 'enabled',
    template_content: {
      sms: '【${signature}】您的验证码是${verification_code}，有效期至${code_expire_time}，请勿泄露给他人。',
      signature: '${signature}',
      sender: '${sender}'
    },
    template_variables: [
      { name: 'verification_code', type: 'string', desc: '验证码' },
      { name: 'code_expire_time', type: 'date', desc: '验证码过期时间' },
      { name: 'signature', type: 'string', desc: '短信签名' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_3',
    template_name: '微信图文消息',
    template_type: 'wechat',
    applicable_scenario: '产品推广营销',
    template_status: 'enabled',
    template_content: {
      wechat: {
        title: '${promotion_title}火热进行中！',
        content: '亲爱的${user_name}，${promotion_title}活动正在进行中，全场${discount_rate}折起！活动截止时间：${promotion_end_time}，快来抢购吧！',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'promotion_title', type: 'string', desc: '活动标题' },
      { name: 'user_name', type: 'string', desc: '用户姓名' },
      { name: 'discount_rate', type: 'number', desc: '折扣率' },
      { name: 'promotion_end_time', type: 'date', desc: '活动结束时间' },
      { name: 'url', type: 'string', desc: '活动链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_4',
    template_name: '企业微信工作通知',
    template_type: 'wecom',
    applicable_scenario: '企业内部通知',
    template_status: 'enabled',
    template_content: {
      wecom: {
        title: '系统维护通知',
        content: '各位同事，系统将于${maintenance_time}进行维护升级，预计维护时间${duration}小时，期间系统将暂停服务，请提前做好相关工作安排。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'maintenance_time', type: 'date', desc: '维护时间' },
      { name: 'duration', type: 'number', desc: '维护时长' },
      { name: 'url', type: 'string', desc: '维护详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_5',
    template_name: '钉钉工作通知',
    template_type: 'dingtalk',
    applicable_scenario: '项目进度通知',
    template_status: 'enabled',
    template_content: {
      dingtalk: {
        title: '项目${project_id}进度更新',
        content: '项目${project_id}当前状态：${project_status}，负责人：${manager_name}，预计完成时间：${completion_time}。请相关人员及时跟进。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'project_id', type: 'string', desc: '项目编号' },
      { name: 'project_status', type: 'string', desc: '项目状态' },
      { name: 'manager_name', type: 'string', desc: '负责人姓名' },
      { name: 'completion_time', type: 'date', desc: '预计完成时间' },
      { name: 'url', type: 'string', desc: '项目详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_6',
    template_name: '生日祝福短信',
    template_type: 'sms',
    applicable_scenario: '客户关怀',
    template_status: 'enabled',
    template_content: {
      sms: '【${signature}】亲爱的${user_name}，祝您生日快乐！${company_name}全体员工为您送上最真挚的祝福，愿您在新的一年里身体健康，万事如意！详情链接：${url}',
      signature: '${signature}',
      sender: '${sender}'
    },
    template_variables: [
      { name: 'user_name', type: 'string', desc: '用户姓名' },
      { name: 'company_name', type: 'string', desc: '公司名称' },
      { name: 'signature', type: 'string', desc: '短信签名' },
      { name: 'url', type: 'string', desc: '详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_7',
    template_name: '微信活动邀请',
    template_type: 'wechat',
    applicable_scenario: '活动邀请',
    template_status: 'enabled',
    template_content: {
      wechat: {
        title: '邀请您参加${event_title}',
        content: '亲爱的${user_name}，诚挚邀请您参加${event_title}活动！活动时间：${event_time}，地点：${event_location}。期待您的到来！',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'event_title', type: 'string', desc: '活动标题' },
      { name: 'user_name', type: 'string', desc: '用户姓名' },
      { name: 'event_time', type: 'date', desc: '活动时间' },
      { name: 'event_location', type: 'string', desc: '活动地点' },
      { name: 'url', type: 'string', desc: '活动详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_8',
    template_name: '企业微信会议通知',
    template_type: 'wecom',
    applicable_scenario: '会议通知',
    template_status: 'enabled',
    template_content: {
      wecom: {
        title: '${meeting_title}会议通知',
        content: '各位同事，定于${meeting_time}召开${meeting_title}会议，参会人员：${attendees}，会议地点：${meeting_location}，请准时参加。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'meeting_title', type: 'string', desc: '会议标题' },
      { name: 'meeting_time', type: 'date', desc: '会议时间' },
      { name: 'attendees', type: 'string', desc: '参会人员' },
      { name: 'meeting_location', type: 'string', desc: '会议地点' },
      { name: 'url', type: 'string', desc: '会议详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_9',
    template_name: '钉钉审批通知',
    template_type: 'dingtalk',
    applicable_scenario: '审批流程通知',
    template_status: 'enabled',
    template_content: {
      dingtalk: {
        title: '审批申请通知',
        content: '${applicant_name}提交了${approval_type}审批申请，申请金额：${amount}元，申请时间：${apply_time}，请及时审批。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'applicant_name', type: 'string', desc: '申请人姓名' },
      { name: 'approval_type', type: 'string', desc: '审批类型' },
      { name: 'amount', type: 'number', desc: '申请金额' },
      { name: 'apply_time', type: 'date', desc: '申请时间' },
      { name: 'url', type: 'string', desc: '审批详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_10',
    template_name: '邮件通知模板',
    template_type: 'email',
    applicable_scenario: '邮件通知',
    template_status: 'enabled',
    template_content: {
      email: '<h3>${email_title}</h3><p>尊敬的${user_name}：</p><p>${email_content}</p><p>如有疑问，请联系我们：${contact_info}</p><p>此邮件由系统自动发送，请勿回复。</p>',
      sender: '${sender}'
    },
    template_variables: [
      { name: 'email_title', type: 'string', desc: '邮件标题' },
      { name: 'user_name', type: 'string', desc: '用户姓名' },
      { name: 'email_content', type: 'string', desc: '邮件内容' },
      { name: 'contact_info', type: 'string', desc: '联系信息' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_11',
    template_name: '系统告警通知',
    template_type: 'sms',
    applicable_scenario: '系统监控告警',
    template_status: 'enabled',
    template_content: {
      sms: '【${signature}】系统告警：${system_name}出现${alert_type}异常，告警时间：${alert_time}，请及时处理。详情链接：${url}',
      signature: '${signature}',
      sender: '${sender}'
    },
    template_variables: [
      { name: 'system_name', type: 'string', desc: '系统名称' },
      { name: 'alert_type', type: 'string', desc: '告警类型' },
      { name: 'alert_time', type: 'date', desc: '告警时间' },
      { name: 'signature', type: 'string', desc: '短信签名' },
      { name: 'url', type: 'string', desc: '详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_12',
    template_name: '微信客服消息',
    template_type: 'wechat',
    applicable_scenario: '客服消息',
    template_status: 'enabled',
    template_content: {
      wechat: {
        title: '客服消息通知',
        content: '您好${user_name}，您的${service_type}问题已处理完成，处理结果：${result}。如有其他问题，请随时联系我们。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'user_name', type: 'string', desc: '用户姓名' },
      { name: 'service_type', type: 'string', desc: '服务类型' },
      { name: 'result', type: 'string', desc: '处理结果' },
      { name: 'url', type: 'string', desc: '工单详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_13',
    template_name: '企业微信考勤通知',
    template_type: 'wecom',
    applicable_scenario: '考勤管理',
    template_status: 'enabled',
    template_content: {
      wecom: {
        title: '考勤异常提醒',
        content: '${employee_name}，您的考勤记录显示${attendance_type}异常，时间：${attendance_time}，请及时处理或联系人事部门。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'employee_name', type: 'string', desc: '员工姓名' },
      { name: 'attendance_type', type: 'string', desc: '考勤类型' },
      { name: 'attendance_time', type: 'date', desc: '考勤时间' },
      { name: 'url', type: 'string', desc: '考勤详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_14',
    template_name: '钉钉任务分配',
    template_type: 'dingtalk',
    applicable_scenario: '任务管理',
    template_status: 'enabled',
    template_content: {
      dingtalk: {
        title: '新任务分配通知',
        content: '${assignee_name}，您有一个新任务：${task_title}，优先级：${priority}，截止时间：${deadline}，请及时处理。',
        url: '${url}'
      },
      sender: '${sender}'
    },
    template_variables: [
      { name: 'assignee_name', type: 'string', desc: '负责人姓名' },
      { name: 'task_title', type: 'string', desc: '任务标题' },
      { name: 'priority', type: 'string', desc: '优先级' },
      { name: 'deadline', type: 'date', desc: '截止时间' },
      { name: 'url', type: 'string', desc: '任务详情链接' },
      { name: 'sender', type: 'string', desc: '发件人' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  },
  {
    template_id: 'example_15',
    template_name: '多通道通知模板',
    template_type: 'multi',
    applicable_scenario: '多渠道通知',
    template_status: 'enabled',
    template_content: {
      title: '${notification_title}',
      content: '${notification_content}',
      sender: '${sender}',
      recipient: '${recipient_name}',
      sms: '【${signature}】${notification_content}',
      email: '<h3>${notification_title}</h3><p>${notification_content}</p>',
      wechat: {
        title: '${notification_title}',
        content: '${notification_content}',
        url: '${detail_url}'
      },
      wecom: {
        title: '${notification_title}',
        content: '${notification_content}',
        url: '${detail_url}'
      },
      dingtalk: {
        title: '${notification_title}',
        content: '${notification_content}',
        url: '${detail_url}'
      }
    },
    template_variables: [
      { name: 'notification_title', type: 'string', desc: '通知标题' },
      { name: 'notification_content', type: 'string', desc: '通知内容' },
      { name: 'sender', type: 'string', desc: '发送方' },
      { name: 'recipient_name', type: 'string', desc: '接收方' },
      { name: 'detail_url', type: 'string', desc: '详情链接' }
    ],
    version: 1,
    created_time: '2024-01-01T00:00:00Z',
    updated_time: '2024-01-01T00:00:00Z'
  }
];

// 获取模板示例的函数
export const getTemplateExamples = (): MessageTemplate[] => {
  return templateExamples;
};

// 根据模板类型获取示例
export const getTemplateExamplesByType = (type: string): MessageTemplate[] => {
  return templateExamples.filter(template => template.template_type === type);
};

// 根据应用场景获取示例
export const getTemplateExamplesByScenario = (scenario: string): MessageTemplate[] => {
  return templateExamples.filter(template => template.applicable_scenario === scenario);
};

// 根据关键词搜索模板
export const searchTemplateExamples = (keyword: string): MessageTemplate[] => {
  const lowerKeyword = keyword.toLowerCase();
  return templateExamples.filter(template =>
    template.template_name.toLowerCase().includes(lowerKeyword) ||
    template.applicable_scenario.toLowerCase().includes(lowerKeyword) ||
    template.template_content.sms?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.email?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.wechat?.title?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.wechat?.content?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.wecom?.title?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.wecom?.content?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.dingtalk?.title?.toLowerCase().includes(lowerKeyword) ||
    template.template_content.dingtalk?.content?.toLowerCase().includes(lowerKeyword)
  );
};

// 获取所有应用场景
export const getAllScenarios = (): string[] => {
  const scenarios = templateExamples.map(template => template.applicable_scenario);
  return [...new Set(scenarios)]; // 去重
};

// 获取所有模板类型
export const getAllTemplateTypes = (): string[] => {
  const types = templateExamples.map(template => template.template_type);
  return [...new Set(types)]; // 去重
};

// 获取随机示例
export const getRandomTemplateExample = (): MessageTemplate => {
  const randomIndex = Math.floor(Math.random() * templateExamples.length);
  return templateExamples[randomIndex];
};

// 获取指定数量的随机示例
export const getRandomTemplateExamples = (count: number): MessageTemplate[] => {
  const shuffled = [...templateExamples].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// 获取热门模板（按使用频率排序）
export const getPopularTemplateExamples = (): MessageTemplate[] => {
  // 这里可以根据实际使用情况调整排序
  const popularIds = [
    'example_1', 'example_2', 'example_3', 'example_4', 'example_5',
    'example_6', 'example_7', 'example_8', 'example_9', 'example_10'
  ];
  return templateExamples.filter(template => popularIds.includes(template.template_id));
};

// 获取最新模板
export const getLatestTemplateExamples = (count: number = 5): MessageTemplate[] => {
  return templateExamples
    .sort((a, b) => new Date(b.created_time).getTime() - new Date(a.created_time).getTime())
    .slice(0, count);
};
