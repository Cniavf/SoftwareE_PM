#!/bin/bash

# AlgoViz Sealos 部署脚本
# 使用方法: ./deploy-sealos.sh [namespace] [repo] [tag]

set -e

# 默认配置
REGISTRY="hzh.sealos.run"
NAMESPACE="${1:-algoviz}"
REPO="${2:-algoviz-app}"
TAG="${3:-latest}"

IMAGE="$REGISTRY/$NAMESPACE/$REPO:$TAG"

echo "=========================================="
echo "AlgoViz Sealos 部署脚本"
echo "=========================================="
echo "镜像: $IMAGE"
echo ""

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "错误: 未找到 Docker，请先安装 Docker"
    exit 1
fi

# 检查是否登录 Sealos 镜像仓库
echo "1. 检查 Docker 登录状态..."
if ! docker info | grep -q "Username"; then
    echo "请先登录 Sealos 镜像仓库:"
    echo "docker login $REGISTRY -u <username> -p <password>"
    exit 1
fi

# 构建 Docker 镜像
echo "2. 构建 Docker 镜像..."
docker build -t "$IMAGE" .

# 推送镜像到 Sealos
echo "3. 推送镜像到 Sealos..."
docker push "$IMAGE"

echo ""
echo "=========================================="
echo "镜像推送完成！"
echo "=========================================="
echo ""
echo "下一步："
echo "1. 登录 Sealos 控制台: https://hzh.sealos.run"
echo "2. 进入「应用管理」"
echo "3. 创建新应用，使用镜像: $IMAGE"
echo "4. 设置环境变量:"
echo "   - ZHIPU_API_KEY: 你的智谱 API 密钥"
echo "   - MIMO_API_KEY: 你的 Mimo API 密钥"
echo "5. 端口设置: 8000"
echo ""
echo "详细步骤请参考 DEPLOY_SEALOS.md"