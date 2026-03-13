#!/bin/bash
# 用法: ./link-to-project.sh <项目文件夹路径>
# 示例: ./link-to-project.sh "/Users/n25821/Documents/Joon/01_项目 Project/trae/新项目"

SHARED_DIR="$(cd "$(dirname "$0")" && pwd)"

if [ -z "$1" ]; then
  echo "❌ 请提供项目文件夹路径"
  echo "用法: $0 <项目文件夹路径>"
  exit 1
fi

TARGET="$1"

if [ ! -d "$TARGET" ]; then
  echo "❌ 目录不存在: $TARGET"
  exit 1
fi

# 删除已有的 .trae（如果存在）
if [ -e "$TARGET/.trae" ] || [ -L "$TARGET/.trae" ]; then
  rm -rf "$TARGET/.trae"
  echo "🗑  已移除旧的 .trae"
fi

# 创建符号链接
ln -s "$SHARED_DIR" "$TARGET/.trae"
echo "✅ 已将 skill 链接到: $TARGET/.trae"
echo "   → $SHARED_DIR"
echo ""
echo "包含的 skills:"
ls "$SHARED_DIR/skills/" 2>/dev/null | while read skill; do
  echo "   • $skill"
done
