#!/usr/bin/env bash
# 按计划「提交代码到 GitHub」执行：添加远程并推送 main 到 GitHub
# 用法: ./scripts/push-to-github.sh <GitHub仓库URL>
# 示例: ./scripts/push-to-github.sh https://github.com/你的用户名/客户管理.git

set -e
REPO_URL="${1:?请提供 GitHub 仓库 URL，例如: https://github.com/用户名/仓库名.git}"

cd "$(dirname "$0")/.."
if git remote get-url origin &>/dev/null; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi
git push -u origin main
echo "已推送到 GitHub: $REPO_URL"
