# GitHub Personal Access Token 创建指南

## 步骤 1: 登录 GitHub
1. 打开浏览器，访问 https://github.com
2. 使用你的账户登录

## 步骤 2: 进入设置
1. 点击右上角的头像
2. 选择「Settings」

## 步骤 3: 进入开发者设置
1. 在左侧导航栏，滚动到底部
2. 点击「Developer settings」

## 步骤 4: 创建 Personal Access Token
1. 在左侧导航栏，点击「Personal access tokens」
2. 选择「Tokens (classic)」
3. 点击「Generate new token」
4. 选择「Generate new token (classic)」

## 步骤 5: 配置 Token
1. **Note**: 填写 token 描述，例如：`AlgoViz 部署`
2. **Expiration**: 选择过期时间，建议选择 `90 days` 或 `No expiration`
3. **Select scopes**: 勾选以下权限：
   - ✅ `repo` - 完整仓库访问权限
   - ✅ `workflow` - GitHub Actions 权限（可选）
   - ✅ `admin:repo_hook` - 仓库 webhook 权限（可选）

## 步骤 6: 生成 Token
1. 点击「Generate token」
2. **重要**：立即复制 token，页面刷新后将无法再次查看
3. 保存 token 到安全的地方

## 步骤 7: 使用 Token
创建仓库时，使用以下命令格式：
```bash
curl -X POST \
  -H "Authorization: token YOUR_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/user/repos \
  -d '{"name":"algoviz","description":"Algorithm Visualization Teaching System","private":false}'
```

## 安全注意事项
1. **不要分享 token**：token 等同于密码，不要公开分享
2. **定期更换**：建议定期更换 token
3. **最小权限**：只授予必要的权限
4. **安全存储**：将 token 存储在安全的地方，不要提交到代码仓库

## 替代方案
如果不想使用 token，可以：
1. 手动在 GitHub 网站上创建仓库
2. 使用 SSH 密钥认证
3. 使用 GitHub CLI（gh）登录

## 故障排查
### Token 无效
- 检查 token 是否过期
- 检查权限是否足够
- 重新生成 token

### 无法创建仓库
- 检查 GitHub 账户是否已验证邮箱
- 检查是否有创建仓库的权限
- 检查仓库名是否已存在