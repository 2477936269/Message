const WebSocket = require('ws');
const { Pool } = require('pg');
const config = require('../config/database');

class MessageLogsWebSocket {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Set();
    this.pool = new Pool(config);
    this.updateInterval = null;
    
    this.init();
  }

  init() {
    this.wss.on('connection', (ws, req) => {
      console.log('🔌 WebSocket客户端连接:', req.socket.remoteAddress);
      
      // 添加客户端到集合
      this.clients.add(ws);
      
      // 发送初始数据
      this.sendInitialData(ws);
      
      // 处理客户端消息
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          this.handleClientMessage(ws, data);
        } catch (error) {
          console.error('处理WebSocket消息失败:', error);
        }
      });
      
      // 处理客户端断开连接
      ws.on('close', () => {
        console.log('🔌 WebSocket客户端断开连接');
        this.clients.delete(ws);
      });
      
      // 处理错误
      ws.on('error', (error) => {
        console.error('WebSocket错误:', error);
        this.clients.delete(ws);
      });
    });
    
    // 启动定时更新
    this.startPeriodicUpdates();
  }

  async sendInitialData(ws) {
    try {
      // 发送实时统计数据
      const realTimeStats = await this.getRealTimeStats();
      this.sendToClient(ws, {
        type: 'realtime-stats',
        data: realTimeStats
      });
      
      // 发送队列状态
      const queueStatus = await this.getQueueStatus();
      this.sendToClient(ws, {
        type: 'queue-status',
        data: queueStatus
      });
      
    } catch (error) {
      console.error('发送初始数据失败:', error);
    }
  }

  async handleClientMessage(ws, message) {
    const { type, data } = message;
    
    switch (type) {
      case 'subscribe':
        // 客户端订阅特定类型的数据
        this.handleSubscription(ws, data);
        break;
      case 'unsubscribe':
        // 客户端取消订阅
        this.handleUnsubscription(ws, data);
        break;
      case 'ping':
        // 心跳检测
        this.sendToClient(ws, { type: 'pong', timestamp: Date.now() });
        break;
      default:
        console.log('未知的WebSocket消息类型:', type);
    }
  }

  handleSubscription(ws, data) {
    // 这里可以实现更复杂的订阅逻辑
    console.log('客户端订阅:', data);
  }

  handleUnsubscription(ws, data) {
    // 这里可以实现更复杂的取消订阅逻辑
    console.log('客户端取消订阅:', data);
  }

  startPeriodicUpdates() {
    // 每30秒更新一次实时数据
    this.updateInterval = setInterval(async () => {
      try {
        await this.broadcastUpdates();
      } catch (error) {
        console.error('广播更新失败:', error);
      }
    }, 30000);
  }

  async broadcastUpdates() {
    if (this.clients.size === 0) return;
    
    try {
      // 获取实时统计数据
      const realTimeStats = await this.getRealTimeStats();
      
      // 获取队列状态
      const queueStatus = await this.getQueueStatus();
      
      // 广播给所有客户端
      this.broadcast({
        type: 'realtime-update',
        data: {
          realTimeStats,
          queueStatus,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('获取更新数据失败:', error);
    }
  }

  async getRealTimeStats() {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT 
          COUNT(*) as total_sent,
          COUNT(CASE WHEN status = 'success' THEN 1 END) as success_count,
          COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
          AVG(CASE WHEN response_time IS NOT NULL THEN response_time END) as avg_response_time,
          SUM(CASE WHEN cost IS NOT NULL THEN cost ELSE 0 END) as total_cost
        FROM message_send_logs 
        WHERE DATE(created_at) = CURRENT_DATE
      `;
      
      const result = await client.query(query);
      const stats = result.rows[0];
      const successRate = stats.total_sent > 0 ? (stats.success_count / stats.total_sent * 100).toFixed(2) : 0;
      
      return {
        totalSent: parseInt(stats.total_sent) || 0,
        successCount: parseInt(stats.success_count) || 0,
        failedCount: parseInt(stats.failed_count) || 0,
        pendingCount: parseInt(stats.pending_count) || 0,
        successRate: parseFloat(successRate),
        avgResponseTime: parseFloat(stats.avg_response_time) || 0,
        totalCost: parseFloat(stats.total_cost) || 0
      };
    } finally {
      client.release();
    }
  }

  async getQueueStatus() {
    // 模拟队列状态数据
    return [
      {
        queueName: 'pending_queue',
        queueType: 'pending',
        currentSize: Math.floor(Math.random() * 100),
        maxSize: 1000,
        processingRatePerMinute: Math.floor(Math.random() * 50) + 10,
        avgWaitTimeMs: Math.floor(Math.random() * 5000) + 1000,
        status: 'normal',
        utilizationPercentage: Math.floor(Math.random() * 30) + 5,
        alertLevel: 'normal'
      },
      {
        queueName: 'retry_queue',
        queueType: 'retry',
        currentSize: Math.floor(Math.random() * 50),
        maxSize: 500,
        processingRatePerMinute: Math.floor(Math.random() * 20) + 5,
        avgWaitTimeMs: Math.floor(Math.random() * 10000) + 5000,
        status: 'normal',
        utilizationPercentage: Math.floor(Math.random() * 20) + 5,
        alertLevel: 'normal'
      },
      {
        queueName: 'priority_queue',
        queueType: 'priority',
        currentSize: Math.floor(Math.random() * 20),
        maxSize: 200,
        processingRatePerMinute: Math.floor(Math.random() * 30) + 15,
        avgWaitTimeMs: Math.floor(Math.random() * 2000) + 500,
        status: 'normal',
        utilizationPercentage: Math.floor(Math.random() * 15) + 5,
        alertLevel: 'normal'
      }
    ];
  }

  sendToClient(ws, data) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(data));
      } catch (error) {
        console.error('发送数据到客户端失败:', error);
        this.clients.delete(ws);
      }
    }
  }

  broadcast(data) {
    const message = JSON.stringify(data);
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(message);
        } catch (error) {
          console.error('广播消息失败:', error);
          this.clients.delete(client);
        }
      }
    });
  }

  // 发送新消息日志事件
  sendNewMessageLog(logData) {
    this.broadcast({
      type: 'new-message-log',
      data: logData,
      timestamp: new Date().toISOString()
    });
  }

  // 发送消息状态更新事件
  sendMessageStatusUpdate(messageId, status, details) {
    this.broadcast({
      type: 'message-status-update',
      data: {
        messageId,
        status,
        details,
        timestamp: new Date().toISOString()
      }
    });
  }

  // 发送队列状态变化事件
  sendQueueStatusChange(queueName, status) {
    this.broadcast({
      type: 'queue-status-change',
      data: {
        queueName,
        status,
        timestamp: new Date().toISOString()
      }
    });
  }

  // 获取连接统计
  getConnectionStats() {
    return {
      totalConnections: this.clients.size,
      activeConnections: Array.from(this.clients).filter(client => client.readyState === WebSocket.OPEN).length
    };
  }

  // 停止服务
  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.close();
      }
    });
    
    this.clients.clear();
    this.wss.close();
  }
}

module.exports = MessageLogsWebSocket;

