# AlgoViz 部署指南

## 本地开发

### 1. 安装依赖
```bash
pip install -r backend/requirements.txt
```

### 2. 设置环境变量
复制 `.env.example` 为 `.env` 并填入你的 API 密钥：
```bash
cp .env.example .env
# 编辑 .env 文件，填入 ZHIPU_API_KEY 和 MIMO_API_KEY
```

### 3. 运行应用
```bash
python run.py
```
访问 http://localhost:8000

## Docker 部署

### 1. 构建镜像
```bash
docker build -t algoviz .
```

### 2. 运行容器
```bash
docker run -d \
  --name algoviz \
  -p 8000:8000 \
  -e ZHIPU_API_KEY="your_key" \
  -e MIMO_API_KEY="your_key" \
  algoviz
```

### 3. 使用 Docker Compose
```bash
# 复制并编辑环境变量
cp .env.example .env
# 编辑 .env 文件

# 启动服务
docker-compose up -d
```

## 部署到 Sealos

### 前置要求
1. 已安装 Sealos CLI 或有访问 Sealos 控制台的权限
2. 已有 Docker 镜像仓库（如 Docker Hub、阿里云 ACR 等）

### 部署步骤

#### 方式一：通过 Sealos 控制台
1. 登录 Sealos 控制台：https://hzh.sealos.run
2. 进入「应用管理」
3. 点击「新建应用」
4. 选择「镜像部署」
5. 填写以下信息：
   - 镜像名称：`your-registry/algoviz:latest`
   - 端口：8000
   - 环境变量：
     - `ZHIPU_API_KEY`: 你的智谱 API 密钥
     - `MIMO_API_KEY`: 你的 Mimo API 密钥
6. 点击「部署」

#### 方式二：通过 kubectl
1. 构建并推送镜像：
```bash
# 构建镜像
docker build -t your-registry/algoviz:latest .

# 推送到镜像仓库
docker push your-registry/algoviz:latest
```

2. 创建 Kubernetes 部署文件 `deployment.yaml`：
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: algoviz
spec:
  replicas: 2
  selector:
    matchLabels:
      app: algoviz
  template:
    metadata:
      labels:
        app: algoviz
    spec:
      containers:
      - name: algoviz
        image: your-registry/algoviz:latest
        ports:
        - containerPort: 8000
        env:
        - name: ZHIPU_API_KEY
          valueFrom:
            secretKeyRef:
              name: algoviz-secrets
              key: zhipu-api-key
        - name: MIMO_API_KEY
          valueFrom:
            secretKeyRef:
              name: algoviz-secrets
              key: mimo-api-key
        livenessProbe:
          httpGet:
            path: /api/health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: algoviz
spec:
  selector:
    app: algoviz
  ports:
  - port: 80
    targetPort: 8000
  type: ClusterIP
```

3. 创建 Secret：
```bash
kubectl create secret generic algoviz-secrets \
  --from-literal=zhipu-api-key="YOUR_ZHIPU_API_KEY" \
  --from-literal=mimo-api-key="YOUR_MIMO_API_KEY"
```

4. 部署：
```bash
kubectl apply -f deployment.yaml
```

### 访问应用
部署成功后，通过 Sealos 控制台分配的域名或 IP 访问应用。

## 环境变量说明

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| `ZHIPU_API_KEY` | 智谱 AI API 密钥 | 无 |
| `MIMO_API_KEY` | Mimo AI API 密钥 | 无 |
| `MIMO_API_URL` | Mimo API 地址 | `https://api.xiaomimimo.com/v1/chat/completions` |
| `HOST` | 服务器监听地址 | `0.0.0.0` |
| `PORT` | 服务器监听端口 | `8000` |

## 故障排查

### 1. 健康检查失败
```bash
# 检查容器日志
docker logs algoviz

# 检查容器状态
docker inspect algoviz
```

### 2. API 调用失败
- 检查 API 密钥是否正确
- 检查网络连接
- 查看应用日志中的错误信息

### 3. 端口冲突
```bash
# 查看端口占用
netstat -tulpn | grep :8000

# 停止冲突的进程
sudo kill -9 <PID>
```