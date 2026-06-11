# Sealos 部署详细指南

## 步骤 1: 登录 Sealos 控制台

1. 打开浏览器，访问：https://hzh.sealos.run
2. 使用你的账户登录

## 步骤 2: 创建镜像仓库

### 2.1 进入镜像仓库服务
1. 在 Sealos 控制台左侧导航栏，找到「镜像仓库」或「容器镜像服务」
2. 点击进入

### 2.2 创建命名空间
1. 点击「创建命名空间」
2. 填写命名空间名称，例如：`algoviz`
3. 点击「确认」

### 2.3 创建镜像仓库
1. 在刚创建的命名空间下，点击「创建镜像仓库」
2. 填写仓库名称，例如：`algoviz-app`
3. 点击「确认」

### 2.4 获取仓库信息
创建完成后，你会看到：
- **仓库地址**：类似 `hzh.sealos.run/algoviz/algoviz-app`
- **登录命令**：类似 `docker login hzh.sealos.run -u username -p password`

## 步骤 3: 构建并推送 Docker 镜像

### 3.1 登录镜像仓库
在终端执行登录命令（从 Sealos 控制台复制）：
```bash
docker login hzh.sealos.run -u <username> -p <password>
```

### 3.2 构建 Docker 镜像
在项目根目录执行：
```bash
docker build -t hzh.sealos.run/algoviz/algoviz-app:latest .
```

### 3.3 推送镜像到 Sealos
```bash
docker push hzh.sealos.run/algoviz/algoviz-app:latest
```

## 步骤 4: 在 Sealos 上部署应用

### 4.1 进入应用管理
1. 在 Sealos 控制台左侧导航栏，找到「应用管理」或「Workloads」
2. 点击「创建应用」或「Deploy」

### 4.2 配置应用
1. **应用名称**：`algoviz`
2. **镜像名称**：`hzh.sealos.run/algoviz/algoviz-app:latest`
3. **端口设置**：
   - 容器端口：`8000`
   - 协议：`TCP`
4. **环境变量**：
   - 添加 `ZHIPU_API_KEY`：你的智谱 API 密钥
   - 添加 `MIMO_API_KEY`：你的 Mimo API 密钥
   - 添加 `MIMO_API_URL`：`https://api.xiaomimimo.com/v1/chat/completions`（可选）
5. **资源限制**（可选）：
   - CPU：`0.5 Core`
   - 内存：`512 Mi`

### 4.3 高级设置（可选）
1. **健康检查**：
   - 路径：`/api/health`
   - 端口：`8000`
   - 初始延迟：`30s`
   - 检查间隔：`10s`
2. **副本数量**：`1`（根据需要调整）

### 4.4 部署应用
1. 检查所有配置无误
2. 点击「部署」或「Create」
3. 等待应用状态变为「Running」

## 步骤 5: 访问应用

1. 在应用管理页面，找到刚部署的 `algoviz` 应用
2. 查看「访问地址」或「Service」
3. 点击访问链接，或复制域名/IP 到浏览器访问

## 故障排查

### 1. 镜像推送失败
```bash
# 检查 Docker 是否登录
docker info | grep Username

# 重新登录
docker logout hzh.sealos.run
docker login hzh.sealos.run -u <username> -p <password>
```

### 2. 应用启动失败
1. 在 Sealos 控制台查看应用日志
2. 检查环境变量是否正确设置
3. 检查镜像是否正确推送

### 3. 无法访问应用
1. 检查应用状态是否为「Running」
2. 检查端口配置是否正确
3. 检查防火墙/安全组设置

## 快速脚本

创建一个部署脚本 `deploy-sealos.sh`：
```bash
#!/bin/bash

# 配置
REGISTRY="hzh.sealos.run"
NAMESPACE="algoviz"
REPO="algoviz-app"
TAG="latest"

IMAGE="$REGISTRY/$NAMESPACE/$REPO:$TAG"

echo "构建 Docker 镜像..."
docker build -t $IMAGE .

echo "推送镜像到 Sealos..."
docker push $IMAGE

echo "镜像推送完成！"
echo "请在 Sealos 控制台部署应用，使用镜像：$IMAGE"
```

## 注意事项

1. **API 密钥安全**：不要在镜像中硬编码 API 密钥，使用环境变量
2. **资源限制**：根据实际使用情况调整 CPU 和内存限制
3. **日志监控**：定期检查应用日志，确保服务正常运行
4. **备份**：定期备份重要数据和配置