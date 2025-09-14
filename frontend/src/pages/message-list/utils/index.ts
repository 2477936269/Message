import { Message } from '../config';

// 渲染消息类型标签
export const renderMessageType = (type: string) => {
  const typeMap = {
    notification: { color: 'blue', text: '通知' },
    alert: { color: 'red', text: '警报' },
    reminder: { color: 'orange', text: '提醒' },
    marketing: { color: 'green', text: '营销' },
  };
  const config = typeMap[type as keyof typeof typeMap] || { color: 'default', text: type };
  return { color: config.color, text: config.text };
};

// 渲染优先级标签
export const renderPriority = (priority: string) => {
  const priorityMap = {
    low: { color: 'default', text: '低' },
    medium: { color: 'blue', text: '中' },
    high: { color: 'orange', text: '高' },
    urgent: { color: 'red', text: '紧急' },
  };
  const config = priorityMap[priority as keyof typeof priorityMap] || { color: 'default', text: priority };
  return { color: config.color, text: config.text };
};

// 渲染状态标签
export const renderStatus = (status: string) => {
  const statusMap = {
    pending: { color: 'default', text: '待发送' },
    sending: { color: 'processing', text: '发送中' },
    sent: { color: 'success', text: '已发送' },
    failed: { color: 'error', text: '发送失败' },
  };
  const config = statusMap[status as keyof typeof statusMap] || { color: 'default', text: status };
  return { color: config.color, text: config.text };
};

// 格式化日期
export const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return date.toLocaleString();
  } catch (e) {
    return '-';
  }
};

// 过滤消息数据
export const filterMessages = (messages: Message[], searchParams: any) => {
  let filteredData = [...messages];

  if (searchParams.titleContains) {
    filteredData = filteredData.filter(msg =>
      msg.title.toLowerCase().includes(searchParams.titleContains.toLowerCase())
    );
  }

  if (searchParams.messageType) {
    filteredData = filteredData.filter(msg =>
      msg.messageType === searchParams.messageType
    );
  }

  if (searchParams.priority) {
    filteredData = filteredData.filter(msg =>
      msg.priority === searchParams.priority
    );
  }

  if (searchParams.status) {
    filteredData = filteredData.filter(msg =>
      msg.status === searchParams.status
    );
  }

  return filteredData;
};

// 分页数据
export const paginateData = (data: Message[], current: number, pageSize: number) => {
  const start = (current - 1) * pageSize;
  const end = start + pageSize;
  return data.slice(start, end);
};

// 处理搜索参数
export const processSearchParams = (values: any) => {
  const processedValues = { ...values };

  if (values.dateRange && values.dateRange.length === 2) {
    processedValues.createdFrom = values.dateRange[0].format('YYYY-MM-DD');
    processedValues.createdTo = values.dateRange[1].format('YYYY-MM-DD');
    delete processedValues.dateRange;
  }

  return processedValues;
};
