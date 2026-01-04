#!/bin/bash

# Playwright 在 WSL 中所需的系統依賴安裝腳本

echo "🔧 安裝 Playwright 所需的系統依賴..."
echo ""

# 檢查是否有 sudo 權限
if [ "$EUID" -ne 0 ]; then 
  echo "❌ 此腳本需要 root 權限"
  echo "請用以下命令運行："
  echo "  sudo bash install-playwright-deps.sh"
  exit 1
fi

# 更新包管理器
echo "📦 更新包管理器..."
apt-get update -qq

# 安裝 Chromium 依賴
echo "📦 安裝 Chromium 依賴..."
apt-get install -y -qq \
  libnspr4 \
  libnss3 \
  libgconf-2-4 \
  libxss1 \
  fonts-liberation \
  libappindicator1 \
  libindicator7 \
  xdg-utils \
  libgbm1 \
  libdbus-1-3

# 安裝 Firefox 依賴
echo "📦 安裝 Firefox 依賴..."
apt-get install -y -qq firefox

# 安裝通用依賴
echo "📦 安裝通用依賴..."
apt-get install -y -qq \
  wget \
  curl \
  git

echo ""
echo "✅ 所有依賴已安裝！"
echo ""
echo "現在可以運行："
echo "  cd /mnt/c/Users/Rueilian/Downloads/Projects/TripPlanner"
echo "  npx playwright test"
