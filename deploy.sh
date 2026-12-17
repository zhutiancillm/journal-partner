#!/bin/bash

# Journal Partner - Deploy Script
# 构建项目并部署到 Obsidian 插件目录

set -e  # Exit on error

cd "$(dirname "$0")"
VAULT_PATH="$PWD/dev-vault"
PLUGIN_DIR="$VAULT_PATH/.obsidian/plugins/journal-partner"

echo "📦 Building Journal Partner..."
npm run build

echo ""
echo "📤 Syncing to Obsidian..."
mkdir -p "$PLUGIN_DIR"
cp dist/main.js "$PLUGIN_DIR/"
cp manifest.json "$PLUGIN_DIR/"
cp styles.css "$PLUGIN_DIR/"

echo ""
echo "✅ Build & Sync complete!"
echo "📍 Installed to: $PLUGIN_DIR"
echo ""
echo "在 Obsidian 中打开 dev-vault，首次使用时启用 Journal Partner。更新后重新加载插件即可。"
