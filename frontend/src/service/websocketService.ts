import { message } from '../utils/message';
export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp?: string;
}

export interface WebSocketService {
  connect(): void;
  disconnect(): void;
  subscribe(eventType: string, callback: (data: any) => void): void;
  unsubscribe(eventType: string): void;
  send(message: any): void;
  isConnected(): boolean;
}

class WebSocketServiceImpl implements WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private eventListeners: Map<string, Set<(data: any) => void>> = new Map();
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private url: string;

  constructor() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = process.env.REACT_APP_WS_HOST || window.location.hostname;
    const port = process.env.REACT_APP_WS_PORT || '50033';
    this.url = `${protocol}//${host}:${port}`;
  }

  connect(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('WebSocket已连接');
      return;
    }

    try {
      console.log('🔌 连接WebSocket:', this.url);
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('✅ WebSocket连接成功');
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.triggerEvent('connected', null);
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('🔌 WebSocket连接关闭:', event.code, event.reason);
        this.stopHeartbeat();
        this.triggerEvent('disconnected', { code: event.code, reason: event.reason });

        // 自动重连
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`🔄 尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          setTimeout(() => this.connect(), this.reconnectInterval);
        } else {
          console.error('❌ WebSocket重连失败，已达到最大重试次数');
          message.error('WebSocket连接失败，请刷新页面重试');
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket连接错误:', error);
        this.triggerEvent('error', error);
      };

    } catch (error) {
      console.error('创建WebSocket连接失败:', error);
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.stopHeartbeat();
      this.ws.close();
      this.ws = null;
    }
  }

  subscribe(eventType: string, callback: (data: any) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set());
    }
    this.eventListeners.get(eventType)!.add(callback);
  }

  unsubscribe(eventType: string): void {
    this.eventListeners.delete(eventType);
  }

  send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket未连接，无法发送消息');
    }
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  private handleMessage(message: WebSocketMessage): void {
    console.log('📨 收到WebSocket消息:', message.type);

    switch (message.type) {
      case 'realtime-stats':
        this.triggerEvent('realtime-stats', message.data);
        break;
      case 'queue-status':
        this.triggerEvent('queue-status', message.data);
        break;
      case 'realtime-update':
        this.triggerEvent('realtime-update', message.data);
        break;
      case 'new-message-log':
        this.triggerEvent('new-message-log', message.data);
        break;
      case 'message-status-update':
        this.triggerEvent('message-status-update', message.data);
        break;
      case 'queue-status-change':
        this.triggerEvent('queue-status-change', message.data);
        break;
      case 'pong':
        // 心跳响应，不需要处理
        break;
      default:
        console.log('未知的WebSocket消息类型:', message.type);
    }
  }

  private triggerEvent(eventType: string, data: any): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`执行事件监听器失败 (${eventType}):`, error);
        }
      });
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected()) {
        this.send({ type: 'ping' });
      }
    }, 30000); // 每30秒发送一次心跳
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }
}

// 创建单例实例
const websocketService: WebSocketService = new WebSocketServiceImpl();

export default websocketService;

