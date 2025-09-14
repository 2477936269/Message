// 消息日志工具函数

// 格式化时间
export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

// 格式化响应时间
export const formatResponseTime = (sendTime: string, responseTime: string): string => {
  const send = new Date(sendTime).getTime();
  const response = new Date(responseTime).getTime();
  const duration = response - send;

  if (duration < 1000) {
    return `${duration}ms`;
  } else if (duration < 60000) {
    return `${(duration / 1000).toFixed(1)}s`;
  } else {
    return `${(duration / 60000).toFixed(1)}min`;
  }
};

// 格式化成本
export const formatCost = (cost: number): string => {
  return `¥${cost.toFixed(4)}`;
};

// 获取状态颜色
export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    success: 'green',
    failed: 'red',
    pending: 'orange',
    sending: 'blue',
    timeout: 'red'
  };
  return colorMap[status] || 'default';
};

// 获取通道类型颜色
export const getChannelTypeColor = (channelType: string): string => {
  const colorMap: Record<string, string> = {
    sms: 'green',
    email: 'blue',
    wechat: 'orange',
    dingtalk: 'purple',
    webhook: 'cyan'
  };
  return colorMap[channelType] || 'default';
};

// 获取优先级颜色
export const getPriorityColor = (priority: string): string => {
  const colorMap: Record<string, string> = {
    urgent: 'red',
    normal: 'blue',
    low: 'green'
  };
  return colorMap[priority] || 'default';
};

// 计算成功率百分比
export const calculateSuccessRate = (successCount: number, totalCount: number): number => {
  if (totalCount === 0) return 0;
  return Math.round((successCount / totalCount) * 100 * 100) / 100;
};

// 格式化队列利用率
export const formatQueueUtilization = (current: number, max: number): number => {
  if (max === 0) return 0;
  return Math.round((current / max) * 100 * 100) / 100;
};

// 获取队列状态
export const getQueueStatus = (utilization: number): 'normal' | 'warning' | 'critical' => {
  if (utilization >= 80) return 'critical';
  if (utilization >= 60) return 'warning';
  return 'normal';
};

// 生成推荐评分
export const generateRecommendationScore = (
  successRate: number,
  responseTime: number,
  cost: number
): number => {
  // 评分算法：成功率权重50%，响应时间权重30%，成本权重20%
  const successScore = successRate / 100;
  const responseScore = Math.max(0, 1 - (responseTime - 500) / 2000); // 500ms为满分，2500ms为0分
  const costScore = Math.max(0, 1 - cost / 0.1); // 0.1元为满分，0.2元为0分

  return Math.round((successScore * 0.5 + responseScore * 0.3 + costScore * 0.2) * 100) / 100;
};

// 生成推荐理由
export const generateRecommendationReasons = (
  successRate: number,
  responseTime: number,
  cost: number
): string[] => {
  const reasons: string[] = [];

  if (successRate >= 95) {
    reasons.push('高成功率');
  } else if (successRate >= 90) {
    reasons.push('良好成功率');
  }

  if (responseTime <= 1000) {
    reasons.push('低延迟');
  } else if (responseTime <= 2000) {
    reasons.push('适中延迟');
  }

  if (cost <= 0.05) {
    reasons.push('低成本');
  } else if (cost <= 0.1) {
    reasons.push('适中成本');
  }

  return reasons;
};

// 格式化错误信息
export const formatErrorMessage = (errorMessage: string): string => {
  if (!errorMessage) return '';

  // 截断过长的错误信息
  if (errorMessage.length > 100) {
    return errorMessage.substring(0, 100) + '...';
  }

  return errorMessage;
};

// 获取失败原因分类
export const getFailureCategory = (errorMessage: string): string => {
  const lowerError = errorMessage.toLowerCase();

  if (lowerError.includes('network') || lowerError.includes('connection')) {
    return '网络连接问题';
  } else if (lowerError.includes('timeout')) {
    return '超时问题';
  } else if (lowerError.includes('auth') || lowerError.includes('unauthorized')) {
    return '认证问题';
  } else if (lowerError.includes('quota') || lowerError.includes('limit')) {
    return '配额限制';
  } else if (lowerError.includes('format') || lowerError.includes('invalid')) {
    return '格式错误';
  } else {
    return '其他问题';
  }
};

// 生成优化建议
export const generateOptimizationSuggestions = (data: any): any[] => {
  const suggestions: any[] = [];

  // 检查成功率低的通道
  data.channelRanking?.forEach((channel: any) => {
    if (channel.successRate < 90) {
      suggestions.push({
        id: `low-success-${channel.channelId}`,
        title: `提升${channel.channelName}成功率`,
        description: `当前${channel.channelName}成功率较低(${channel.successRate}%)，建议检查网络连接和API配置`,
        expectedEffect: '成功率提升至95%以上',
        implementationDifficulty: '中等',
        priority: 'high'
      });
    }
  });

  // 检查响应时间长的通道
  data.channelRanking?.forEach((channel: any) => {
    if (channel.avgResponseTime > 2000) {
      suggestions.push({
        id: `slow-response-${channel.channelId}`,
        title: `优化${channel.channelName}响应时间`,
        description: `当前${channel.channelName}平均响应时间较长(${channel.avgResponseTime}ms)`,
        expectedEffect: '响应时间降低至1000ms以下',
        implementationDifficulty: '中等',
        priority: 'medium'
      });
    }
  });

  // 检查队列积压
  data.queueStatus?.forEach((queue: any) => {
    if (queue.utilizationPercentage > 60) {
      suggestions.push({
        id: `queue-optimization-${queue.queueName}`,
        title: `优化${queue.queueName}处理效率`,
        description: `当前${queue.queueName}利用率较高(${queue.utilizationPercentage}%)`,
        expectedEffect: '队列利用率降低至50%以下',
        implementationDifficulty: '低',
        priority: 'medium'
      });
    }
  });

  return suggestions;
};
