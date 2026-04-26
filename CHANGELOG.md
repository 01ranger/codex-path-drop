# Changelog

All notable changes to Codex Path Drop are documented here.

## 0.0.8

- Added a project icon for GitHub and VS Code Marketplace.
- Declared the Marketplace icon in `package.json`.

## 0.0.7

- Added the **Add to Codex** Explorer context menu action.
- Moved **Add to Codex** to the top of the image file context menu.
- Kept the terminal insertion behavior non-submitting by default.

## 0.0.5

- Added smart terminal insertion to avoid Codex CLI converting pasted image paths into `[Image #]` attachments.
- Added slower typewriter mode as a fallback.

## 0.0.2

- Replaced the Webview drop target with a native VS Code Tree View drag-and-drop target for more reliable Explorer drops.

## 0.0.1

- Added the initial Codex Path Drop view.
- Added Explorer context menu fallback actions.
- Added configurable path formatting.

## 中文变更记录

### 0.0.8

- 新增用于 GitHub 和 VS Code Marketplace 的项目图标。
- 在 `package.json` 中声明 Marketplace 图标。

### 0.0.7

- 新增 Explorer 右键菜单 **Add to Codex**。
- 将 **Add to Codex** 排到图片文件右键菜单顶部。
- 默认仍然只插入路径，不自动提交 Codex CLI 消息。

### 0.0.5

- 新增 smart 终端插入模式，避免 Codex CLI 把粘贴的图片路径转成 `[Image #]` 附件。
- 保留更慢但更保守的 typewriter 模式。

### 0.0.2

- 将 Webview 拖拽区域替换为 VS Code 原生 Tree View 拖拽目标，提高 Explorer 拖拽稳定性。

### 0.0.1

- 新增 Codex Path Drop 视图。
- 新增 Explorer 右键菜单备用入口。
- 新增路径格式配置。
