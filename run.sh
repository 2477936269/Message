#!/bin/bash

# 消息分发系统启动脚本
# 作者: Message Distribution Team
# 版本: 2.0.0

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 默认参数
INSTALL_DEPS=false
BACKEND_PORT=50033
FRONTEND_PORT=30033
MAX_PORT_ATTEMPTS=10

# 解析命令行参数
while [[ $# -gt 0 ]]; do
    case $1 in
        -n|--install-deps)
            INSTALL_DEPS=true
            shift
            ;;
        -bp|--backend-port)
            BACKEND_PORT=$2
            shift 2
            ;;
        -fp|--frontend-port)
            FRONTEND_PORT=$2
            shift 2
            ;;
        -h|--help)
            echo "用法: $0 [选项]"
            echo ""
            echo "选项:"
            echo "  -n, --install-deps    安装依赖包"
            echo "  -bp, --backend-port   指定后端端口 (默认: 50033)"
            echo "  -fp, --frontend-port  指定前端端口 (默认: 30033)"
            echo "  -h, --help            显示帮助信息"
            echo ""
            echo "示例:"
            echo "  $0                    # 使用默认端口启动服务"
            echo "  $0 -n                 # 安装依赖后启动服务"
            echo "  $0 -bp 50034 -fp 30034 # 使用自定义端口启动服务"
            exit 0
            ;;
        *)
            echo "未知选项: $1"
            echo "使用 $0 --help 查看帮助信息"
            exit 1
            ;;
    esac
done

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

# 检查端口是否被占用
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # 端口被占用
    else
        return 1  # 端口空闲
    fi
}

# 查找可用端口
find_available_port() {
    local start_port=$1
    local max_attempts=$2
    local current_port=$start_port
    local attempts=0
    
    while [ $attempts -lt $max_attempts ]; do
        if ! check_port $current_port; then
            echo $current_port
            return 0
        fi
        current_port=$((current_port + 1))
        attempts=$((attempts + 1))
    done
    
    return 1
}

# 强制杀掉占用指定端口的进程
kill_port_force() {
    local port=$1
    if check_port $port; then
        log_warning "端口 $port 被占用，正在强制杀掉相关进程..."
        local pids=$(lsof -ti:$port 2>/dev/null)
        if [ ! -z "$pids" ]; then
            # 尝试正常终止
            echo $pids | xargs kill -TERM 2>/dev/null || true
            sleep 2
            
            # 检查是否还有进程
            local remaining_pids=$(lsof -ti:$port 2>/dev/null)
            if [ ! -z "$remaining_pids" ]; then
                # 强制终止
                echo $remaining_pids | xargs sudo kill -9 2>/dev/null || true
                sleep 1
            fi
            
            # 最终检查
            if ! check_port $port; then
                log_success "端口 $port 已释放"
            else
                log_warning "端口 $port 可能仍有进程占用，但将继续启动"
            fi
        fi
    else
        log_info "端口 $port 空闲"
    fi
}

# 检查依赖
check_dependencies() {
    log_info "检查系统依赖..."
    
    # 检查Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js 未安装，请先安装 Node.js"
        exit 1
    fi
    
    # 检查npm
    if ! command -v npm &> /dev/null; then
        log_error "npm 未安装，请先安装 npm"
        exit 1
    fi
    
    # 检查lsof
    if ! command -v lsof &> /dev/null; then
        log_error "lsof 未安装，请先安装 lsof (sudo apt install lsof)"
        exit 1
    fi
    
    # 检查curl
    if ! command -v curl &> /dev/null; then
        log_error "curl 未安装，请先安装 curl"
        exit 1
    fi
    
    log_success "系统依赖检查完成"
}

# 安装依赖
install_dependencies() {
    if [ "$INSTALL_DEPS" = true ]; then
        log_info "安装项目依赖..."
        
        # 安装后端依赖
        if [ -f "backend/package.json" ]; then
            log_info "安装后端依赖..."
            cd backend
            npm install
            cd ..
        fi
        
        # 安装前端依赖
        if [ -d "frontend" ] && [ -f "frontend/package.json" ]; then
            log_info "安装前端依赖..."
            cd frontend
            npm install
            cd ..
        fi
        
        log_success "依赖安装完成"
    else
        log_info "跳过依赖安装 (使用 -n 参数可安装依赖)"
    fi
}

# 创建.env文件
create_env_file() {
    log_info "创建环境配置文件..."
    
    cat > backend/.env << EOF
# 消息分发系统环境配置
# 后端配置
BACKEND_PORT=${BACKEND_PORT}
NODE_ENV=development

# 前端配置
FRONTEND_PORT=${FRONTEND_PORT}
REACT_APP_API_BASE_URL=http://localhost:${BACKEND_PORT}

# 数据库配置
DATABASE_URL="postgresql://dms_user_001:password_123@pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com:5432/message?schema=public"
DB_HOST=pgm-2zeon89j316678p4po.pg.rds.aliyuncs.com
DB_PORT=5432
DB_NAME=message
DB_USER=dms_user_001
DB_PASSWORD=password_123
DB_SCHEMA=public

# 日志配置
LOG_LEVEL=info
LOG_FILE=logs/app.log

# 安全配置
JWT_SECRET=your-secret-key-here
SESSION_SECRET=your-session-secret-here

# 限流配置
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# 缓存配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# 邮件配置
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password

# 短信配置
SMS_PROVIDER=aliyun
SMS_ACCESS_KEY=your-access-key
SMS_SECRET_KEY=your-secret-key
SMS_SIGN_NAME=your-sign-name

# 微信配置
WECHAT_APP_ID=your-app-id
WECHAT_APP_SECRET=your-app-secret
WECHAT_TOKEN=your-token
EOF

    log_success "环境配置文件创建完成: backend/.env"
}

# 更新前端配置
update_frontend_config() {
    log_info "更新前端配置..."
    
    # 更新前端package.json中的端口
    if [ -f "frontend/package.json" ]; then
        sed -i "s/\"start\": \"PORT=[0-9]* react-scripts start\"/\"start\": \"PORT=${FRONTEND_PORT} react-scripts start\"/" frontend/package.json
        log_success "前端端口配置更新为 ${FRONTEND_PORT}"
    fi
    
    # 创建前端环境配置
    if [ -d "frontend" ]; then
        cat > frontend/.env << EOF
# 前端环境配置
REACT_APP_API_BASE_URL=http://localhost:${BACKEND_PORT}
REACT_APP_ENV=development
REACT_APP_VERSION=1.0.0
EOF
        log_success "前端环境配置文件创建完成: frontend/.env"
    fi
}

# 更新后端配置
update_backend_config() {
    log_info "更新后端配置..."
    
    # 更新backend/app.js中的端口配置
    if [ -f "backend/app.js" ]; then
        sed -i "s/const PORT = process.env.PORT || [0-9]*;/const PORT = process.env.PORT || ${BACKEND_PORT};/" backend/app.js
        log_success "后端端口配置更新为 ${BACKEND_PORT}"
    fi
}

# 启动后端服务
start_backend() {
    log_info "启动后端服务..."
    
    # 检查并释放端口
    kill_port_force $BACKEND_PORT
    
    # 如果端口仍被占用，尝试动态分配
    if check_port $BACKEND_PORT; then
        log_warning "端口 ${BACKEND_PORT} 仍被占用，尝试动态分配端口..."
        local new_port=$(find_available_port $((BACKEND_PORT + 1)) $MAX_PORT_ATTEMPTS)
        if [ $? -eq 0 ]; then
            BACKEND_PORT=$new_port
            log_success "使用动态分配端口: ${BACKEND_PORT}"
            # 更新环境配置
            sed -i "s/BACKEND_PORT=[0-9]*/BACKEND_PORT=${BACKEND_PORT}/" backend/.env
            sed -i "s/REACT_APP_API_BASE_URL=http:\/\/localhost:[0-9]*/REACT_APP_API_BASE_URL=http:\/\/localhost:${BACKEND_PORT}/" backend/.env
        else
            log_error "无法找到可用端口"
            exit 1
        fi
    fi
    
    # 启动后端
    cd backend
    nohup node app.js > logs/backend.log 2>&1 &
    local backend_pid=$!
    cd ..
    
    # 等待服务启动
    sleep 5
    
    # 检查服务是否启动成功
    if check_port $BACKEND_PORT; then
        log_success "后端服务启动成功 (PID: $backend_pid, 端口: ${BACKEND_PORT})"
        echo $backend_pid > .backend.pid
        echo $BACKEND_PORT > .backend.port
    else
        log_error "后端服务启动失败"
        exit 1
    fi
}

# 启动前端服务
start_frontend() {
    log_info "启动前端服务..."
    
    # 检查并释放端口
    kill_port_force $FRONTEND_PORT
    
    # 如果端口仍被占用，尝试动态分配
    if check_port $FRONTEND_PORT; then
        log_warning "端口 ${FRONTEND_PORT} 仍被占用，尝试动态分配端口..."
        local new_port=$(find_available_port $((FRONTEND_PORT + 1)) $MAX_PORT_ATTEMPTS)
        if [ $? -eq 0 ]; then
            FRONTEND_PORT=$new_port
            log_success "使用动态分配端口: ${FRONTEND_PORT}"
            # 更新前端配置
            sed -i "s/\"start\": \"PORT=[0-9]* react-scripts start\"/\"start\": \"PORT=${FRONTEND_PORT} react-scripts start\"/" frontend/package.json
        else
            log_error "无法找到可用端口"
            exit 1
        fi
    fi
    
    # 启动前端
    cd frontend
    nohup npm start > ../backend/logs/frontend.log 2>&1 &
    local frontend_pid=$!
    cd ..
    
    # 等待服务启动
    sleep 15
    
    # 检查服务是否启动成功
    if check_port $FRONTEND_PORT; then
        log_success "前端服务启动成功 (PID: $frontend_pid, 端口: ${FRONTEND_PORT})"
        echo $frontend_pid > .frontend.pid
        echo $FRONTEND_PORT > .frontend.port
    else
        log_error "前端服务启动失败"
        exit 1
    fi
}

# 创建日志目录
create_logs_dir() {
    if [ ! -d "backend/logs" ]; then
        mkdir -p backend/logs
        log_success "日志目录创建完成: backend/logs/"
    fi
}

# 健康检查
health_check() {
    log_info "执行健康检查..."
    
    # 读取实际使用的端口
    local actual_backend_port=${BACKEND_PORT}
    local actual_frontend_port=${FRONTEND_PORT}
    
    if [ -f ".backend.port" ]; then
        actual_backend_port=$(cat .backend.port)
    fi
    
    if [ -f ".frontend.port" ]; then
        actual_frontend_port=$(cat .frontend.port)
    fi
    
    # 检查后端健康状态
    local backend_health=false
    for i in {1..10}; do
        if curl -s http://localhost:${actual_backend_port}/api/health > /dev/null 2>&1; then
            backend_health=true
            break
        fi
        sleep 1
    done
    
    if [ "$backend_health" = true ]; then
        log_success "后端健康检查通过"
    else
        log_warning "后端健康检查失败"
    fi
    
    # 检查前端健康状态
    local frontend_health=false
    for i in {1..10}; do
        if curl -s http://localhost:${actual_frontend_port} > /dev/null 2>&1; then
            frontend_health=true
            break
        fi
        sleep 1
    done
    
    if [ "$frontend_health" = true ]; then
        log_success "前端健康检查通过"
    else
        log_warning "前端健康检查失败"
    fi
}

# 显示服务状态
show_status() {
    # 读取实际使用的端口
    local actual_backend_port=${BACKEND_PORT}
    local actual_frontend_port=${FRONTEND_PORT}
    
    if [ -f ".backend.port" ]; then
        actual_backend_port=$(cat .backend.port)
    fi
    
    if [ -f ".frontend.port" ]; then
        actual_frontend_port=$(cat .frontend.port)
    fi
    
    echo ""
    log_success "🎉 消息分发系统启动完成！"
    echo ""
    echo "📊 服务状态:"
    echo "  ✅ 后端服务: http://localhost:${actual_backend_port}"
    echo "  ✅ 前端服务: http://localhost:${actual_frontend_port}"
    echo ""
    echo "🔧 API接口:"
    echo "  📍 健康检查: http://localhost:${actual_backend_port}/api/health"
    echo "  📍 系统状态: http://localhost:${actual_backend_port}/api/status"
    echo "  📍 消息发送: http://localhost:${actual_backend_port}/api/message/send"
    echo "  📍 规则管理: http://localhost:${actual_backend_port}/api/rule/list"
    echo "  📍 通道管理: http://localhost:${actual_backend_port}/api/channel/list"
    echo "  📍 模板管理: http://localhost:${actual_backend_port}/api/template/list"
    echo "  📍 统计接口: http://localhost:${actual_backend_port}/api/stats/overview"
    echo ""
    echo "📝 日志文件:"
    echo "  📄 后端日志: backend/logs/backend.log"
    echo "  📄 前端日志: backend/logs/frontend.log"
    echo ""
    echo "🛑 停止服务: ./stop.sh"
    echo "🔄 重启服务: ./restart.sh"
    echo ""
    echo "💡 提示: 使用 ./run.sh -n 可以安装依赖"
    echo "💡 提示: 使用 ./run.sh -bp <端口> -fp <端口> 可以指定端口"
    echo ""
}

# 主函数
main() {
    echo "🚀 消息分发系统启动脚本 v2.0.0"
    echo "================================"
    
    # 显示启动参数
    if [ "$INSTALL_DEPS" = true ]; then
        log_info "启动模式: 安装依赖 + 启动服务"
    else
        log_info "启动模式: 仅启动服务 (跳过依赖安装)"
    fi
    log_info "后端端口: ${BACKEND_PORT}"
    log_info "前端端口: ${FRONTEND_PORT}"
    echo ""
    
    # 检查依赖
    check_dependencies
    
    # 创建日志目录
    create_logs_dir
    
    # 创建环境配置
    create_env_file
    
    # 更新配置
    update_frontend_config
    update_backend_config
    
    # 安装依赖
    install_dependencies
    
    # 启动服务
    start_backend
    start_frontend
    
    # 健康检查
    health_check
    
    # 显示状态
    show_status
}

# 执行主函数
main "$@"
