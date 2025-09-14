#!/bin/bash

# 消息分发系统重启脚本
# 作者: Message Distribution Team
# 版本: 1.0.0

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 主函数
main() {
    echo "🔄 消息分发系统重启脚本"
    echo "================================"
    echo ""
    
    log_info "开始重启服务..."
    
    # 停止服务
    log_info "第一步: 停止现有服务"
    if [ -f "./stop.sh" ]; then
        ./stop.sh
    else
        log_error "停止脚本不存在: ./stop.sh"
        exit 1
    fi
    
    echo ""
    
    # 等待服务完全停止
    log_info "第二步: 等待服务完全停止..."
    sleep 3
    
    # 启动服务
    log_info "第三步: 启动服务"
    if [ -f "./run.sh" ]; then
        ./run.sh
    else
        log_error "启动脚本不存在: ./run.sh"
        exit 1
    fi
    
    echo ""
    log_success "🔄 服务重启完成！"
}

# 执行主函数
main "$@"
