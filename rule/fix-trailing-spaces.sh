#!/bin/bash

# 尾随空格自动修复脚本
# 使用方法: ./fix-trailing-spaces.sh [选项]
# 选项:
#   -c, --check    只检查尾随空格，不修复
#   -f, --fix      修复尾随空格
#   -a, --all      检查并修复所有代码文件
#   -h, --help     显示帮助信息

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 默认配置
CHECK_ONLY=false
FIX_MODE=false
CHECK_ALL=false
SRC_DIR="src"
FILE_EXTENSIONS=("*.tsx" "*.ts" "*.js" "*.jsx" "*.css" "*.html" "*.json" "*.md")

# 显示帮助信息
show_help() {
    echo -e "${BLUE}尾随空格自动修复脚本${NC}"
    echo ""
    echo "使用方法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -c, --check     只检查尾随空格，不修复"
    echo "  -f, --fix       修复尾随空格"
    echo "  -a, --all       检查并修复所有代码文件"
    echo "  -d, --dir DIR   指定要检查的目录 (默认: src)"
    echo "  -h, --help      显示帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 --check      检查 src 目录下的尾随空格"
    echo "  $0 --fix        修复 src 目录下的尾随空格"
    echo "  $0 --all        检查并修复所有代码文件"
    echo "  $0 --dir frontend/src --fix  修复指定目录"
}

# 解析命令行参数
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -c|--check)
                CHECK_ONLY=true
                shift
                ;;
            -f|--fix)
                FIX_MODE=true
                shift
                ;;
            -a|--all)
                CHECK_ALL=true
                FIX_MODE=true
                shift
                ;;
            -d|--dir)
                SRC_DIR="$2"
                shift 2
                ;;
            -h|--help)
                show_help
                exit 0
                ;;
            *)
                echo -e "${RED}错误: 未知选项 $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
}

# 检查尾随空格
check_trailing_spaces() {
    local dir="$1"
    local pattern="$2"
    
    echo -e "${BLUE}检查目录: $dir${NC}"
    echo -e "${BLUE}文件模式: $pattern${NC}"
    echo ""
    
    # 构建 find 命令
    local find_cmd="find \"$dir\" -name \"$pattern\""
    for ext in "${FILE_EXTENSIONS[@]:1}"; do
        find_cmd="$find_cmd -o -name \"$ext\""
    done
    
    # 检查尾随空格
    local files_with_trailing=$(eval "$find_cmd" | xargs grep -l '[[:space:]]$' 2>/dev/null || true)
    
    if [[ -z "$files_with_trailing" ]]; then
        echo -e "${GREEN}✅ 没有发现尾随空格${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠️  发现以下文件包含尾随空格:${NC}"
        echo ""
        
        local count=0
        while IFS= read -r file; do
            if [[ -n "$file" ]]; then
                echo -e "${YELLOW}  $file${NC}"
                # 显示具体的行号和内容
                grep -n '[[:space:]]$' "$file" | while read -r line; do
                    echo -e "    ${RED}$line${NC}"
                done
                ((count++))
            fi
        done <<< "$files_with_trailing"
        
        echo ""
        echo -e "${YELLOW}总计: $count 个文件包含尾随空格${NC}"
        return 1
    fi
}

# 修复尾随空格
fix_trailing_spaces() {
    local dir="$1"
    local pattern="$2"
    
    echo -e "${BLUE}修复目录: $dir${NC}"
    echo -e "${BLUE}文件模式: $pattern${NC}"
    echo ""
    
    # 构建 find 命令
    local find_cmd="find \"$dir\" -name \"$pattern\""
    for ext in "${FILE_EXTENSIONS[@]:1}"; do
        find_cmd="$find_cmd -o -name \"$ext\""
    done
    
    # 修复尾随空格
    local files_to_fix=$(eval "$find_cmd" | xargs grep -l '[[:space:]]$' 2>/dev/null || true)
    
    if [[ -z "$files_to_fix" ]]; then
        echo -e "${GREEN}✅ 没有需要修复的文件${NC}"
        return 0
    else
        echo -e "${YELLOW}🔧 正在修复以下文件:${NC}"
        echo ""
        
        local count=0
        while IFS= read -r file; do
            if [[ -n "$file" ]]; then
                echo -e "${BLUE}  修复: $file${NC}"
                sed -i 's/[[:space:]]*$//' "$file"
                ((count++))
            fi
        done <<< "$files_to_fix"
        
        echo ""
        echo -e "${GREEN}✅ 成功修复 $count 个文件${NC}"
        return 0
    fi
}

# 备份文件
backup_files() {
    local dir="$1"
    local backup_dir="backup_$(date +%Y%m%d_%H%M%S)"
    
    echo -e "${YELLOW}📦 创建备份目录: $backup_dir${NC}"
    mkdir -p "$backup_dir"
    
    # 构建 find 命令
    local find_cmd="find \"$dir\" -name \"${FILE_EXTENSIONS[0]}\""
    for ext in "${FILE_EXTENSIONS[@]:1}"; do
        find_cmd="$find_cmd -o -name \"$ext\""
    done
    
    # 复制文件到备份目录
    eval "$find_cmd" | while read -r file; do
        if [[ -f "$file" ]]; then
            local relative_path="${file#$dir/}"
            local backup_path="$backup_dir/$(dirname "$relative_path")"
            mkdir -p "$backup_path"
            cp "$file" "$backup_path/"
        fi
    done
    
    echo -e "${GREEN}✅ 备份完成${NC}"
}

# 主函数
main() {
    echo -e "${BLUE}🚀 尾随空格处理工具${NC}"
    echo "=================================="
    
    # 解析参数
    parse_args "$@"
    
    # 如果没有指定模式，默认检查
    if [[ "$CHECK_ONLY" == false && "$FIX_MODE" == false ]]; then
        CHECK_ONLY=true
    fi
    
    # 检查目录是否存在
    if [[ ! -d "$SRC_DIR" ]]; then
        echo -e "${RED}❌ 错误: 目录 '$SRC_DIR' 不存在${NC}"
        exit 1
    fi
    
    # 如果指定了 --all，检查整个项目
    if [[ "$CHECK_ALL" == true ]]; then
        SRC_DIR="."
    fi
    
    # 执行检查
    if [[ "$CHECK_ONLY" == true ]]; then
        check_trailing_spaces "$SRC_DIR" "${FILE_EXTENSIONS[0]}"
        exit $?
    fi
    
    # 执行修复
    if [[ "$FIX_MODE" == true ]]; then
        # 询问是否备份
        echo -e "${YELLOW}⚠️  是否在修复前创建备份? (y/N)${NC}"
        read -r response
        if [[ "$response" =~ ^[Yy]$ ]]; then
            backup_files "$SRC_DIR"
        fi
        
        fix_trailing_spaces "$SRC_DIR" "${FILE_EXTENSIONS[0]}"
        
        # 修复后再次检查
        echo ""
        echo -e "${BLUE}🔍 修复后检查:${NC}"
        check_trailing_spaces "$SRC_DIR" "${FILE_EXTENSIONS[0]}"
    fi
}

# 运行主函数
main "$@"




