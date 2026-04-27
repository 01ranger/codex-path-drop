# Codex Path Drop

[English](README.md)

<p align="center">
  <img src="assets/icon.png" alt="Codex Path Drop 图标" width="96" height="96">
</p>

Codex Path Drop 是一个 VS Code 扩展，用来把本地文件和文件夹路径发送到当前 active terminal 里的 Codex CLI 会话。

它适合这种场景：你希望 Codex 看到的是路径文本：

```text
/Users/hanliang/Desktop/pic-clean/input/foo.png
```

而不是把文件内容或图片作为附件上传。

## 功能

- 在本地文件和文件夹右键菜单中提供 **Add to Codex**。
- 支持 Explorer 单选和多选文件、文件夹，或文件夹与文件混选。
- 向当前 active terminal 插入原始绝对路径，每个路径独占一行。
- 默认不自动按 Enter，避免误提交 Codex CLI 消息。
- 可以继续输入说明，再由用户手动提交。
- 支持复制格式化后的路径到剪贴板。
- 使用 smart 终端插入模式，避免 Codex CLI 把快速粘贴的图片路径转成 `[Image #]` 附件。

## 从源码安装

```bash
git clone https://github.com/01ranger/codex-path-drop.git
cd codex-path-drop
npm ci
npm run package:vsix
code --install-extension codex-path-drop-0.0.11.vsix --force
```

如果 macOS 上没有 `code` 命令，可以在 VS Code 命令面板执行 **Shell Command: Install 'code' command in PATH**。

## 使用方法

1. 打开 VS Code terminal，并启动 Codex CLI。
2. 打开 Explorer。
3. 右键任意本地文件或文件夹，选择 **Add to Codex**。
4. 如需添加多个路径，在 Explorer 中多选文件和文件夹，再右键选择 **Add to Codex**。
5. 选中的绝对路径会按每行一个插入当前 active terminal，不会自动提交消息。

多选插入示例：

```text
/Users/hanliang/Desktop/project/assets/a.png
/Users/hanliang/Desktop/project/docs/spec.md
/Users/hanliang/Desktop/project/src
```

在 VS Code 允许扩展贡献菜单的地方，**Add to Codex** 也会尽量出现在已打开本地文件的编辑器相关右键菜单中。部分内置预览器内容区域不开放扩展右键菜单贡献点，因此这些区域可能不会显示该入口。

## 命令

| 命令 | 说明 |
| --- | --- |
| `Codex Path Drop: Add to Codex` | 把选中的本地文件或文件夹路径插入当前 Codex CLI terminal。 |
| `Codex Path Drop: Send Path to Terminal` | 同样的终端插入行为，名称更通用。 |
| `Codex Path Drop: Copy Path` | 按当前配置复制选中的路径。 |

## 配置

```json
{
  "codexPathDrop.pathMode": "absolute",
  "codexPathDrop.wrapStyle": "none",
  "codexPathDrop.append": "space",
  "codexPathDrop.smartDelayMs": 90
}
```

| 配置项 | 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `codexPathDrop.pathMode` | `absolute`, `relative` | `absolute` | 控制复制绝对路径还是工作区相对路径。 |
| `codexPathDrop.wrapStyle` | `none`, `quotes`, `backticks`, `shellEscape` | `none` | 控制复制路径如何包裹。 |
| `codexPathDrop.append` | `none`, `space`, `newline` | `space` | 控制复制路径 payload 后追加什么内容。 |
| `codexPathDrop.smartDelayMs` | 数字 | `90` | **Add to Codex** 删除临时无效后缀前的等待时间。 |

**Add to Codex** 使用固定路径格式：原始绝对路径、不加引号、不做 shell 转义、每个路径独占一行，并且不自动提交。多选插入会在路径之间使用软换行，而不是逐个发送 Enter。路径格式配置仍可用于 **Copy Path**。

## 为什么需要 smart 模式

Codex CLI 会把快速粘贴进来的本地图片路径识别为图片附件。smart 模式会先短暂插入一个尾部斜杠，再自动 Backspace 删除。

Codex CLI 做粘贴检测时看到的是临时无效路径：

```text
/path/to/image.png/
```

最终输入框里显示的仍然是正常路径：

```text
/path/to/image.png
```

如果你的 Codex CLI 版本仍然把路径转成 `[Image #]`，可以调大 `codexPathDrop.smartDelayMs`。

## 限制

- 这个扩展面向运行在 VS Code terminal 里的 Codex CLI。它不会修改官方 Codex WebView 或桌面应用。
- 扩展只能把文本发送给当前 active VS Code terminal。没有 active terminal 时会提示先打开或聚焦一个 terminal。
- 扩展会发送到 `vscode.window.activeTerminal`；不会判断该 terminal 是否正在运行 Codex。
- 文件夹只会作为文件夹路径发送；不会扫描、展开、上传或摘要文件夹内容。
- 部分编辑器预览区域可能不支持 VS Code 扩展贡献的右键菜单入口。

## 开发

```bash
npm ci
npm run check
npm run compile
```

在 VS Code 里调试扩展：

1. 用 VS Code 打开本仓库。
2. 按 `F5`。
3. 在 Extension Development Host 窗口中打开 terminal，测试 Explorer 或编辑器右键菜单。

打包本地 VSIX：

```bash
npm run package:vsix
```

## 发布

GitHub Release 和 VS Code Marketplace 发布准备见 [docs/PUBLISHING.zh-CN.md](docs/PUBLISHING.zh-CN.md)。

## 隐私

这个扩展不会上传文件，也不会读取并发送文件内容。它只格式化本地文件和文件夹路径，并把路径字符串写入当前 VS Code terminal 或剪贴板。

## 许可证

MIT
