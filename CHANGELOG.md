# Changelog

All notable changes to Codex Path Drop are documented here.

## 0.0.11

- Fixed multi-select **Add to Codex** insertion so newline-separated paths use soft line breaks instead of being sent as separate Enter submissions.

## 0.0.9

- Removed the Explorer sidebar **Codex Path Drop** drop view.
- Made **Add to Codex** the primary path insertion flow from Explorer and supported editor context menus.
- Expanded **Add to Codex** from image files to any local file or folder.
- Added Explorer multi-select insertion with one raw absolute path per line.
- Fixed **Add to Codex** to insert into the active terminal without auto-submit and without checking whether Codex is running.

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

### 0.0.11

- 修复多选 **Add to Codex** 插入行为：多行路径会使用软换行，不再被逐个换行发送成 Enter 提交。

### 0.0.9

- 移除 Explorer 侧边栏中的 **Codex Path Drop** 拖拽视图。
- 将 **Add to Codex** 作为 Explorer 和受支持编辑器右键菜单中的主要路径插入流程。
- 将 **Add to Codex** 从图片文件扩展为任意本地文件或文件夹。
- 支持 Explorer 多选后按每行一个原始绝对路径插入。
- 固定 **Add to Codex** 行为：插入到 active terminal、不自动提交，也不校验 terminal 是否正在运行 Codex。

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
