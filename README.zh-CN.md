# Codex Path Drop

[English](README.md)

<p align="center">
  <img src="assets/icon.png" alt="Codex Path Drop 图标" width="96" height="96">
</p>

Codex Path Drop 是一个 VS Code 扩展，用来把本地图片文件路径发送到当前 active terminal 里的 Codex CLI 会话。

它适合这种场景：你希望 Codex 看到的是路径文本：

```text
/Users/hanliang/Desktop/pic-clean/input/foo.png
```

而不是把图片作为附件上传。

## 功能

- 在 Explorer 侧边栏提供 **Codex Path Drop** 视图。
- 支持从 VS Code Explorer 拖拽本地图片文件到扩展视图。
- 在 Explorer 图片右键菜单中提供 **Add to Codex**。
- 默认发送绝对路径到当前 active terminal。
- 默认不自动按 Enter，避免误提交 Codex CLI 消息。
- 默认在路径后追加空格，方便继续输入说明。
- 支持多文件插入。
- 支持复制格式化后的路径到剪贴板。
- 使用 smart 终端插入模式，避免 Codex CLI 把快速粘贴的图片路径转成 `[Image #]` 附件。

## 从源码安装

```bash
git clone https://github.com/01ranger/codex-path-drop.git
cd codex-path-drop
npm ci
npm run package:vsix
code --install-extension codex-path-drop-0.0.8.vsix --force
```

如果 macOS 上没有 `code` 命令，可以在 VS Code 命令面板执行 **Shell Command: Install 'code' command in PATH**。

## 使用方法

1. 打开 VS Code terminal，并启动 Codex CLI。
2. 打开 Explorer。
3. 二选一操作：
   - 把一个或多个图片文件拖到 **Codex Path Drop** 视图。
   - 右键图片文件，选择 **Add to Codex**。
4. 图片路径会插入当前 active terminal，不会自动提交消息。

## 命令

| 命令 | 说明 |
| --- | --- |
| `Codex Path Drop: Add to Codex` | 把选中的图片路径插入当前 Codex CLI terminal。 |
| `Codex Path Drop: Send Path to Terminal` | 同样的终端插入行为，名称更通用。 |
| `Codex Path Drop: Copy Path` | 按当前配置复制选中的图片路径。 |
| `Codex Path Drop: Copy Last Dropped Paths` | 复制最近一次拖拽或处理过的路径。 |

## 配置

```json
{
  "codexPathDrop.pathMode": "absolute",
  "codexPathDrop.wrapStyle": "none",
  "codexPathDrop.append": "space",
  "codexPathDrop.autoSubmit": false,
  "codexPathDrop.terminalInputMode": "smart",
  "codexPathDrop.smartDelayMs": 90,
  "codexPathDrop.typeDelayMs": 4
}
```

| 配置项 | 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `codexPathDrop.pathMode` | `absolute`, `relative` | `absolute` | 控制插入绝对路径还是工作区相对路径。 |
| `codexPathDrop.wrapStyle` | `none`, `quotes`, `backticks`, `shellEscape` | `none` | 控制每个路径如何包裹。 |
| `codexPathDrop.append` | `none`, `space`, `newline` | `space` | 控制插入路径后追加什么内容。 |
| `codexPathDrop.autoSubmit` | `true`, `false` | `false` | 开启后会发送 Enter。Codex CLI 对话输入建议保持关闭。 |
| `codexPathDrop.terminalInputMode` | `smart`, `typewriter`, `sendText` | `smart` | 控制路径写入 terminal 的方式。 |
| `codexPathDrop.smartDelayMs` | 数字 | `90` | smart 模式删除临时无效后缀前的等待时间。 |
| `codexPathDrop.typeDelayMs` | 数字 | `4` | typewriter 模式每个字符之间的等待时间。 |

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

如果你的 Codex CLI 版本仍然把路径转成 `[Image #]`，可以调大 `codexPathDrop.smartDelayMs`。如果想使用更慢但更保守的方式，可以把 `codexPathDrop.terminalInputMode` 设为 `typewriter`。

## 限制

- 这个扩展面向运行在 VS Code terminal 里的 Codex CLI。它不会修改官方 Codex WebView 或桌面应用的拖拽行为。
- 如果直接把图片拖到 Codex 自己的输入框里，仍然可能生成图片附件。
- 扩展只能把文本发送给当前 active VS Code terminal。没有 active terminal 时会提示创建一个。

## 开发

```bash
npm ci
npm run check
npm run compile
```

在 VS Code 里调试扩展：

1. 用 VS Code 打开本仓库。
2. 按 `F5`。
3. 在 Extension Development Host 窗口中打开 terminal，测试右键菜单或拖拽视图。

打包本地 VSIX：

```bash
npm run package:vsix
```

## 发布

GitHub Release 和 VS Code Marketplace 发布准备见 [docs/PUBLISHING.zh-CN.md](docs/PUBLISHING.zh-CN.md)。

## 隐私

这个扩展不会上传图片，也不会读取并发送文件内容。它只格式化本地文件路径，并把路径字符串写入当前 VS Code terminal 或剪贴板。

## 许可证

MIT
