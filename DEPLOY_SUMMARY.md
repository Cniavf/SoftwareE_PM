# AlgoViz 部署总结

## 已创建的部署文件

### 1. Docker 相关文件
- **Dockerfile** - Docker 镜像构建文件
- **docker-compose.yml** - Docker Compose 配置文件
- **.dockerignore** - Docker 构建排除文件

### 2. 环境配置文件
- **.env.example** - 环境变量示例文件
- **start.sh** - 生产环境启动脚本

### 3. 部署指南文档
- **DEPLOY.md** - 通用部署指南
- **DEPLOY_SEALOS.md** - Sealos 专用部署指南
- **DEPLOY_SUMMARY.md** - 本文件

### 4. 自动化部署脚本
- **deploy-sealos.sh** - Bash 部署脚本
- **deploy-sealos.ps1** - PowerShell 部署脚本

## 部署步骤

### 快速部署 (使用自动化脚本)

#### Windows (PowerShell)
```powershell
# 1. 登录 Sealos 镜像仓库
docker login hzh.sealos.run -u <username> -p <password>

# 2. 运行部署脚本
.\deploy-sealos.ps1
```

#### Linux/Mac (Bash)
```bash
# 1. 登录 Sealos 镜像仓库
docker login hzh.sealos.run -u <username> -p <password>

# 2. 添加执行权限
chmod +x deploy-sealos.sh

# 3. 运行部署脚本
./deploy-sealos.sh
```

### 手动部署步骤

#### 步骤 1: 构建 Docker 镜像
```bash
docker build -t hzh.sealos.run/algoviz/algoviz-app:latest .
```

#### 步骤 2: 推送镜像到 Sealos
```bash
docker push hzh.sealos.run/algoviz/algoviz-app:latest
```

#### 步骤 3: 在 Sealos 控制台部署
1. 访问 https://hzh.sealos.run
2. 进入「应用管理」
3. 创建新应用，使用镜像：`hzh.sealos.run/algoviz/algoviz-app:latest`
4. 设置环境变量：
   - `ZHIPU_API_KEY`: 你的智谱 API 密钥
   - `MIMO_API_KEY`: 你的 Mimo API 密钥
5. 端口设置：8000
6. 部署应用

## 环境变量说明

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| `ZHIPU_API_KEY` | 智谱 AI API 密钥 | 无 |
| `MIMO_API_KEY` | Mimo AI API 密钥 | 无 |
| `MIMO_API_URL` | Mimo API 地址 | `https://api.xiaomimimo.com/v1/chat/completions` |
| `HOST` | 服务器监听地址 | `0.0.0.0` |
| `PORT` | 服务器监听端口 | `8000` |
| `WORKERS` | Gunicorn worker 数量 | `4` |

## 本地开发

### 安装依赖
```bash
pip install -r backend/requirements.txt
```

### 设置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，填入 API 密钥
```

### 运行应用
```bash
python run.py
```
访问 http://localhost:8000

## 生产环境配置

### 使用 Gunicorn (推荐)
```bash
# 安装 Gunicorn
pip install gunicorn uvicorn[standard]

# 启动服务
gunicorn backend.main:app \
    --worker-class uvicorn.workers.UvicornWorker \
    --bind 0.0.0.0:8000 \
    --workers 4 \
    --timeout 120
```

### 使用启动脚本
```bash
chmod +x start.sh
./start.sh
```

## 故障排查

### 1. 镜像构建失败
- 检查 Docker 是否安装并运行
- 检查网络连接
- 查看构建日志：`docker build -t algoviz . 2>&1 | tee build.log`

### 2. 镜像推送失败
- 检查是否登录镜像仓库：`docker info | grep Username`
- 检查镜像名称是否正确
- 检查网络连接

### 3. 应用启动失败
- 检查环境变量是否正确设置
- 查看应用日志
- 检查端口是否被占用

### 4. 无法访问应用
- 检查应用状态是否为 Running
- 检查端口配置
- 检查防火墙/安全组设置

## 注意事项

1. **API 密钥安全**：不要在代码中硬编码 API 密钥，使用环境变量
2. **资源限制**：根据实际使用情况调整 CPU 和内存限制
3. **日志监控**：定期检查应用日志，确保服务正常运行
4. **备份**：定期备份重要数据和配置
5. **更新**：定期更新依赖包，修复安全漏洞

## 相关文档

- [Docker 官方文档](https://docs.docker.com/)
- [Sealos 官方文档](https://sealos.io/)
- [FastAPI 部署文档](https://fastapi.tiangolo.com/deployment/)
- [Gunicorn 配置](https://docs.gunicorn.org/en/stable/configure.html)