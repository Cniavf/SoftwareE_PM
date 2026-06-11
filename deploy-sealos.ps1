# AlgoViz Sealos 部署脚本 (PowerShell)
# 使用方法: .\deploy-sealos.ps1 -Namespace algoviz -Repo algoviz-app -Tag latest

param(
    [string]$Registry = "hzh.sealos.run",
    [string]$Namespace = "algoviz",
    [string]$Repo = "algoviz-app",
    [string]$Tag = "latest"
)

$Image = "$Registry/$Namespace/$Repo`:$Tag"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "AlgoViz Sealos 部署脚本" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "镜像: $Image" -ForegroundColor Yellow
Write-Host ""

# 检查 Docker 是否安装
try {
    docker version | Out-Null
} catch {
    Write-Host "错误: 未找到 Docker，请先安装 Docker" -ForegroundColor Red
    exit 1
}

# 检查是否登录 Sealos 镜像仓库
Write-Host "1. 检查 Docker 登录状态..." -ForegroundColor Green
$loginInfo = docker info 2>&1 | Select-String "Username"
if (-not $loginInfo) {
    Write-Host "请先登录 Sealos 镜像仓库:" -ForegroundColor Yellow
    Write-Host "docker login $Registry -u <username> -p <password>" -ForegroundColor Yellow
    exit 1
}

# 构建 Docker 镜像
Write-Host "2. 构建 Docker 镜像..." -ForegroundColor Green
docker build -t $Image .
if ($LASTEXITCODE -ne 0) {
    Write-Host "错误: Docker 镜像构建失败" -ForegroundColor Red
    exit 1
}

# 推送镜像到 Sealos
Write-Host "3. 推送镜像到 Sealos..." -ForegroundColor Green
docker push $Image
if ($LASTEXITCODE -ne 0) {
    Write-Host "错误: 镜像推送失败" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "镜像推送完成！" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "下一步：" -ForegroundColor Yellow
Write-Host "1. 登录 Sealos 控制台: https://hzh.sealos.run" -ForegroundColor White
Write-Host "2. 进入「应用管理」" -ForegroundColor White
Write-Host "3. 创建新应用，使用镜像: $Image" -ForegroundColor White
Write-Host "4. 设置环境变量:" -ForegroundColor White
Write-Host "   - ZHIPU_API_KEY: 你的智谱 API 密钥" -ForegroundColor White
Write-Host "   - MIMO_API_KEY: 你的 Mimo API 密钥" -ForegroundColor White
Write-Host "5. 端口设置: 8000" -ForegroundColor White
Write-Host ""
Write-Host "详细步骤请参考 DEPLOY_SEALOS.md" -ForegroundColor Cyan