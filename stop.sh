#!/bin/bash

# 消息分发系统停止脚本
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

# 检查进程是否存在
check_process() {
    local pid=$1
    if [ -n "$pid" ] && kill -0 $pid 2>/dev/null; then
        return 0  # 进程存在
    else
        return 1  # 进程不存在
    fi
}

# 安全停止进程
stop_process() {
    local pid=$1
    local process_name=$2
    
    if [ -n "$pid" ] && check_process $pid; then
        log_info "正在停止 $process_name (PID: $pid)..."
        
        # 尝试正常终止
        kill -TERM $pid 2>/dev/null || true
        sleep 3
        
        # 检查是否还在运行
        if check_process $pid; then
            log_warning "$process_name 仍在运行，强制终止..."
            kill -9 $pid 2>/dev/null || true
            sleep 1
        fi
        
        # 最终检查
        if check_process $pid; then
            log_error "无法停止 $process_name"
            return 1
        else
            log_success "$process_name 已停止"
            return 0
        fi
    else
        log_info "$process_name 未运行"
        return 0
    fi
}

# 停止后端服务
stop_backend() {
    log_info "停止后端服务..."
    
    if [ -f ".backend.pid" ]; then
        local backend_pid=$(cat .backend.pid)
        stop_process $backend_pid "后端服务"
        rm -f .backend.pid
        rm -f .backend.port
    else
        log_info "后端服务PID文件不存在"
    fi
    
    # 检查端口是否释放
    if [ -f ".backend.port" ]; then
        local backend_port=$(cat .backend.port)
        if lsof -Pi :$backend_port -sTCP:LISTEN -t >/dev/null 2>&1; then
            log_warning "端口 $backend_port 仍被占用，尝试强制释放..."
            local pids=$(lsof -ti:$backend_port 2>/dev/null)
            if [ ! -z "$pids" ]; then
                echo $pids | xargs kill -9 2>/dev/null || true
                sleep 1
            fi
        fi
        rm -f .backend.port
    fi
}

# 停止前端服务
stop_frontend() {
    log_info "停止前端服务..."
    
    if [ -f ".frontend.pid" ]; then
        local frontend_pid=$(cat .frontend.pid)
        stop_process $frontend_pid "前端服务"
        rm -f .frontend.pid
        rm -f .frontend.port
    else
        log_info "前端服务PID文件不存在"
    fi
    
    # 检查端口是否释放
    if [ -f ".frontend.port" ]; then
        local frontend_port=$(cat .frontend.port)
        if lsof -Pi :$frontend_port -sTCP:LISTEN -t >/dev/null 2>&1; then
            log_warning "端口 $frontend_port 仍被占用，尝试强制释放..."
            local pids=$(lsof -ti:$frontend_port 2>/dev/null)
            if [ ! -z "$pids" ]; then
                echo $pids | xargs kill -9 2>/dev/null || true
                sleep 1
            fi
        fi
        rm -f .frontend.port
    fi
}

# 清理临时文件
cleanup() {
    log_info "清理临时文件..."
    
    # 删除PID文件
    rm -f .backend.pid .frontend.pid
    rm -f .backend.port .frontend.port
    
    # 删除可能的锁文件
    rm -f backend/.pid
    rm -f frontend/.pid
    
    log_success "临时文件清理完成"
}

# 显示停止状态
show_status() {
    echo ""
    log_success "🛑 消息分发系统已停止"
    echo ""
    echo "📊 停止状态:"
    
    # 检查后端
    if [ -f ".backend.pid" ]; then
        local backend_pid=$(cat .backend.pid)
        if check_process $backend_pid; then
            echo "  ❌ 后端服务: 仍在运行 (PID: $backend_pid)"
        else
            echo "  ✅ 后端服务: 已停止"
        fi
    else
        echo "  ✅ 后端服务: 已停止"
    fi
    
    # 检查前端
    if [ -f ".frontend.pid" ]; then
        local frontend_pid=$(cat .frontend.pid)
        if check_process $frontend_pid; then
            echo "  ❌ 前端服务: 仍在运行 (PID: $frontend_pid)"
        else
            echo "  ✅ 前端服务: 已停止"
        fi
    else
        echo "  ✅ 前端服务: 已停止"
    fi
    
    echo ""
    echo "🔄 重新启动: ./run.sh"
    echo "🔄 重启服务: ./restart.sh"
    echo ""
}

# 主函数
main() {
    echo "🛑 消息分发系统停止脚本"
    echo "================================"
    echo ""
    
    # 停止服务
    stop_backend
    stop_frontend
    
    # 清理临时文件
    cleanup
    
    # 显示状态
    show_status
}

# 执行主函数
main "$@"
