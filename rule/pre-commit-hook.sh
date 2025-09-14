#!/bin/bash

# Git pre-commit 钩子 - 尾随空格检查
# 将此文件复制到 .git/hooks/pre-commit 并添加执行权限

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 检查代码格式...${NC}"

# 检查尾随空格
check_trailing_spaces() {
    local files_with_trailing=""
    local staged_files=$(git diff --cached --name-only --diff-filter=ACM)
    
    for file in $staged_files; do
        # 只检查文本文件
        if [[ "$file" =~ \.(tsx?|jsx?|css|html|json|md)$ ]]; then
            if grep -q '[[:space:]]$' "$file"; then
                files_with_trailing="$files_with_trailing $file"
            fi
        fi
    done
    
    if [[ -n "$files_with_trailing" ]]; then
        echo -e "${RED}❌ 发现以下文件包含尾随空格:${NC}"
        for file in $files_with_trailing; do
            echo -e "${RED}  $file${NC}"
            # 显示具体的行号
            grep -n '[[:space:]]$' "$file" | while read -r line; do
                echo -e "    ${YELLOW}$line${NC}"
            done
        done
        
        echo ""
        echo -e "${YELLOW}💡 可以使用以下命令自动修复:${NC}"
        echo -e "${BLUE}  ./rule/fix-trailing-spaces.sh --fix${NC}"
        echo ""
        echo -e "${RED}提交被阻止，请修复尾随空格后重新提交${NC}"
        return 1
    fi
    
    echo -e "${GREEN}✅ 没有发现尾随空格${NC}"
    return 0
}

# 检查文件末尾换行符
check_final_newline() {
    local files_without_newline=""
    local staged_files=$(git diff --cached --name-only --diff-filter=ACM)
    
    for file in $staged_files; do
        # 只检查文本文件
        if [[ "$file" =~ \.(tsx?|jsx?|css|html|json|md)$ ]]; then
            if [[ -s "$file" ]] && [[ $(tail -c1 "$file" | wc -l) -eq 0 ]]; then
                files_without_newline="$files_without_newline $file"
            fi
        fi
    done
    
    if [[ -n "$files_without_newline" ]]; then
        echo -e "${YELLOW}⚠️  以下文件末尾缺少换行符:${NC}"
        for file in $files_without_newline; do
            echo -e "${YELLOW}  $file${NC}"
        done
        
        echo ""
        echo -e "${YELLOW}💡 建议在文件末尾添加换行符${NC}"
    else
        echo -e "${GREEN}✅ 所有文件都有正确的换行符${NC}"
    fi
}

# 检查 ESLint 错误
check_eslint() {
    if command -v npx >/dev/null 2>&1; then
        echo -e "${BLUE}🔍 运行 ESLint 检查...${NC}"
        
        # 检查暂存的文件
        local staged_files=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(tsx?|jsx?)$' || true)
        
        if [[ -n "$staged_files" ]]; then
            # 临时保存暂存的文件
            local temp_dir=$(mktemp -d)
            for file in $staged_files; do
                mkdir -p "$temp_dir/$(dirname "$file")"
                git show ":$file" > "$temp_dir/$file"
            done
            
            # 运行 ESLint
            if cd frontend 2>/dev/null && npx eslint --ext .ts,.tsx,.js,.jsx "$temp_dir" 2>/dev/null; then
                echo -e "${GREEN}✅ ESLint 检查通过${NC}"
            else
                echo -e "${YELLOW}⚠️  ESLint 发现一些问题，但不会阻止提交${NC}"
            fi
            
            # 清理临时文件
            rm -rf "$temp_dir"
        fi
    else
        echo -e "${YELLOW}⚠️  npx 不可用，跳过 ESLint 检查${NC}"
    fi
}

# 检查 TypeScript 类型错误
check_typescript() {
    if command -v npx >/dev/null 2>&1; then
        echo -e "${BLUE}🔍 检查 TypeScript 类型...${NC}"
        
        # 检查是否有 TypeScript 文件
        local ts_files=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(tsx?)$' || true)
        
        if [[ -n "$ts_files" ]]; then
            if cd frontend 2>/dev/null && npx tsc --noEmit 2>/dev/null; then
                echo -e "${GREEN}✅ TypeScript 类型检查通过${NC}"
            else
                echo -e "${YELLOW}⚠️  TypeScript 发现类型错误，但不会阻止提交${NC}"
            fi
        fi
    else
        echo -e "${YELLOW}⚠️  npx 不可用，跳过 TypeScript 检查${NC}"
    fi
}

# 主函数
main() {
    echo "=================================="
    
    # 检查尾随空格
    if ! check_trailing_spaces; then
        exit 1
    fi
    
    # 检查文件末尾换行符
    check_final_newline
    
    # 检查 ESLint
    check_eslint
    
    # 检查 TypeScript
    check_typescript
    
    echo ""
    echo -e "${GREEN}✅ 所有检查通过，可以提交${NC}"
    echo "=================================="
}

# 运行主函数
main "$@"




