# 腾讯云企业微信服务配置指南

## 📋 配置步骤

### 1. 获取腾讯云API密钥

1. 登录腾讯云控制台：https://console.cloud.tencent.com/
2. 点击右上角头像 → "访问管理" → "API密钥管理"
3. 点击"新建密钥"
4. 记录下以下信息：
   - **SecretId**: `您的SecretId`
   - **SecretKey**: `您的SecretKey`

### 2. 配置环境变量

将以下内容添加到您的 `~/.bashrc` 文件中：

```bash
# 腾讯云企业微信服务配置
export TENCENT_SECRET_ID="您的SecretId"
export TENCENT_SECRET_KEY="您的SecretKey"
```

然后重新加载配置：
```bash
source ~/.bashrc
```

### 3. 验证配置

运行以下命令验证配置是否正确：

```bash
echo $TENCENT_SECRET_ID
echo $TENCENT_SECRET_KEY
```

### 4. 测试腾讯云服务

运行测试脚本：

```bash
cd backend
node test_third_party_service.js
```

## 🔧 前端配置

在前端调用API时，添加 `useThirdParty: true` 参数：

```javascript
// 使用腾讯云服务获取Token
const response = await fetch('/api/wecom/validate-token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    corpId: 'wwe9388780dfbe5fab',
    secret: 'UTPNJaipvvAQqo7GzN_b21kRSBmepi12FnDQ846b46I',
    useThirdParty: true  // 启用腾讯云服务
  })
});
```

## 💰 费用说明

- **免费额度**：通常每月有免费API调用次数
- **超出费用**：按API调用次数收费
- **计费方式**：按量计费，用多少付多少

## 🔒 安全注意事项

1. **不要将API密钥提交到代码仓库**
2. **使用环境变量存储敏感信息**
3. **定期轮换API密钥**
4. **监控API调用日志**

## 📞 技术支持

- 腾讯云企业微信服务文档：https://cloud.tencent.com/document/product/1094
- 腾讯云技术支持：https://cloud.tencent.com/support
- 企业微信官方文档：https://work.weixin.qq.com/api/doc

