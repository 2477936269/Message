#!/bin/bash

# 添加导入语句
sed -i 's|import Statistics from "./pages/statistics/index";|import Statistics from "./pages/statistics/index";\nimport MessageLogs from "./pages/message-logs/index";|' src/routes.tsx

# 在统计分析路由后添加消息日志路由
sed -i '/path: "statistics",/,/},/a\          {\n            path: "logs",\n            key: "message.logs",\n            label: "消息日志",\n            element: <MessageLogs />,\n            icon: <ClockCircleOutlined />,\n          },' src/routes.tsx

echo "路由添加完成"
