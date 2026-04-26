# Codex Path Drop

[简体中文](README.zh-CN.md)

<p align="center">
  <img src="assets/icon.png" alt="Codex Path Drop icon" width="96" height="96">
</p>

Codex Path Drop is a VS Code extension for sending local image file paths to the active Codex CLI terminal session.

It is built for workflows where you want Codex to see a path such as:

```text
/Users/hanliang/Desktop/pic-clean/input/foo.png
```

instead of receiving the image as an uploaded attachment.

## Features

- Adds a **Codex Path Drop** view in the Explorer sidebar.
- Lets you drag local image files from VS Code Explorer into the drop view.
- Adds an Explorer context menu action: **Add to Codex**.
- Sends absolute paths to the active terminal by default.
- Does not press Enter by default, so the Codex CLI prompt is not submitted accidentally.
- Appends a trailing space by default so you can keep typing instructions.
- Supports multi-file insertion.
- Supports copying formatted paths to the clipboard.
- Uses a smart terminal insertion mode to avoid Codex CLI converting pasted image paths into `[Image #]` attachments.

## Install From Source

```bash
git clone https://github.com/01ranger/codex-path-drop.git
cd codex-path-drop
npm ci
npm run package:vsix
code --install-extension codex-path-drop-0.0.8.vsix --force
```

If the `code` command is not available on macOS, run **Shell Command: Install 'code' command in PATH** from the VS Code command palette.

## Usage

1. Open a VS Code terminal and start Codex CLI.
2. Open Explorer.
3. Use either workflow:
   - Drag one or more image files into **Codex Path Drop**.
   - Right-click an image file and choose **Add to Codex**.
4. The image path is inserted into the current active terminal without submitting the message.

## Commands

| Command | Description |
| --- | --- |
| `Codex Path Drop: Add to Codex` | Insert selected image paths into the active Codex CLI terminal. |
| `Codex Path Drop: Send Path to Terminal` | Same terminal insertion behavior with a more generic command name. |
| `Codex Path Drop: Copy Path` | Copy selected image paths using the configured path format. |
| `Codex Path Drop: Copy Last Dropped Paths` | Copy the most recent paths handled by the drop view. |

## Settings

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

| Setting | Values | Default | Description |
| --- | --- | --- | --- |
| `codexPathDrop.pathMode` | `absolute`, `relative` | `absolute` | Controls whether inserted paths are absolute or workspace-relative. |
| `codexPathDrop.wrapStyle` | `none`, `quotes`, `backticks`, `shellEscape` | `none` | Controls how each path is wrapped. |
| `codexPathDrop.append` | `none`, `space`, `newline` | `space` | Controls what is appended after the inserted path payload. |
| `codexPathDrop.autoSubmit` | `true`, `false` | `false` | Sends Enter after insertion when enabled. Keep this disabled for Codex CLI chat prompts. |
| `codexPathDrop.terminalInputMode` | `smart`, `typewriter`, `sendText` | `smart` | Controls how text is inserted into the terminal. |
| `codexPathDrop.smartDelayMs` | number | `90` | Delay before smart mode removes its temporary invalid path suffix. |
| `codexPathDrop.typeDelayMs` | number | `4` | Delay between characters in typewriter mode. |

## Why Smart Mode Exists

Codex CLI can treat a fast-pasted local image path as an image attachment. Smart mode avoids that by briefly inserting a trailing slash after each image path, then removing it with Backspace.

Codex CLI sees the temporary invalid path during paste detection:

```text
/path/to/image.png/
```

The final prompt still contains the normal path:

```text
/path/to/image.png
```

If your Codex CLI build still converts paths into `[Image #]`, increase `codexPathDrop.smartDelayMs`. If you prefer the older slower behavior, set `codexPathDrop.terminalInputMode` to `typewriter`.

## Limitations

- The extension targets Codex CLI running in a VS Code terminal. It does not modify the official Codex webview or desktop app drag behavior.
- Dropping files directly into Codex's own UI can still create image attachments.
- The extension can only send text to the current active VS Code terminal. If no terminal is active, it prompts you to create one.

## Development

```bash
npm ci
npm run check
npm run compile
```

Run the extension in VS Code:

1. Open this repository in VS Code.
2. Press `F5`.
3. In the Extension Development Host window, open a terminal and test the Explorer context menu or drop view.

Package a local VSIX:

```bash
npm run package:vsix
```

## Publishing

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for GitHub release and VS Code Marketplace preparation steps.

## Privacy

This extension does not upload images and does not send file contents anywhere. It formats local file paths and writes those path strings to the active VS Code terminal or clipboard.

## License

MIT
