/**
 * 日志工具模块
 * 提供统一的日志记录功能
 */

const winston = require('winston');
const path = require('path');

// 创建日志目录
const logDir = path.join(__dirname, '../logs');

// 定义日志格式
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// 控制台格式
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    return log;
  })
);

// 创建 logger 实例
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'message-distribution-system' },
  transports: [
    // 错误日志文件
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // 所有日志文件
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// 在开发环境下添加控制台输出
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: consoleFormat
  }));
}

// 添加自定义方法
logger.startup = (message, meta = {}) => {
  logger.info(`🚀 ${message}`, { type: 'startup', ...meta });
};

logger.shutdown = (message, meta = {}) => {
  logger.info(`🛑 ${message}`, { type: 'shutdown', ...meta });
};

logger.kafka = (message, meta = {}) => {
  logger.info(`📨 ${message}`, { type: 'kafka', ...meta });
};

logger.wecom = (message, meta = {}) => {
  logger.info(`💬 ${message}`, { type: 'wecom', ...meta });
};

logger.network = (message, meta = {}) => {
  logger.info(`🌐 ${message}`, { type: 'network', ...meta });
};

logger.security = (message, meta = {}) => {
  logger.warn(`🔒 ${message}`, { type: 'security', ...meta });
};

// 处理未捕获的异常
logger.exceptions.handle(
  new winston.transports.File({
    filename: path.join(logDir, 'exceptions.log')
  })
);

// 处理未处理的 Promise 拒绝
logger.rejections.handle(
  new winston.transports.File({
    filename: path.join(logDir, 'rejections.log')
  })
);

module.exports = logger;




