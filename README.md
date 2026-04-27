# Codex Path Drop

[简体中文](README.zh-CN.md)

<p align="center">
  <img src="assets/icon.png" alt="Codex Path Drop icon" width="96" height="96">
</p>

Codex Path Drop is a VS Code extension for sending local file and folder paths to the active Codex CLI terminal session.

It is built for workflows where you want Codex to see a path such as:

```text
/Users/hanliang/Desktop/pic-clean/input/foo.png
```

instead of receiving file contents or image files as uploaded attachments.

## Features

- Adds **Add to Codex** to local file and folder context menus.
- Supports Explorer single-select and multi-select actions for files, folders, or both.
- Inserts one raw absolute path per line into the active terminal.
- Does not press Enter, so the Codex CLI prompt is not submitted accidentally.
- Lets you keep typing instructions before manually submitting.
- Supports copying formatted paths to the clipboard.
- Uses a smart terminal insertion mode to avoid Codex CLI converting pasted image paths into `[Image #]` attachments.

## Install From Source

```bash
git clone https://github.com/01ranger/codex-path-drop.git
cd codex-path-drop
npm ci
npm run package:vsix
code --install-extension codex-path-drop-0.0.11.vsix --force
```

If the `code` command is not available on macOS, run **Shell Command: Install 'code' command in PATH** from the VS Code command palette.

## Usage

1. Open a VS Code terminal and start Codex CLI.
2. Open Explorer.
3. Right-click any local file or folder and choose **Add to Codex**.
4. For multiple items, select the files and folders in Explorer, then right-click and choose **Add to Codex**.
5. The selected absolute paths are inserted into the current active terminal, one path per line, without submitting the message.

Example multi-select insertion:

```text
/Users/hanliang/Desktop/project/assets/a.png
/Users/hanliang/Desktop/project/docs/spec.md
/Users/hanliang/Desktop/project/src
```

When available, **Add to Codex** also appears in editor-related context menus for the active local file. VS Code does not expose every built-in editor or preview surface to extension-contributed context menus, so some preview content areas may not show the action.

## Commands

| Command | Description |
| --- | --- |
| `Codex Path Drop: Add to Codex` | Insert selected local file or folder paths into the active Codex CLI terminal. |
| `Codex Path Drop: Send Path to Terminal` | Same terminal insertion behavior with a more generic command name. |
| `Codex Path Drop: Copy Path` | Copy selected paths using the configured path format. |

## Settings

```json
{
  "codexPathDrop.pathMode": "absolute",
  "codexPathDrop.wrapStyle": "none",
  "codexPathDrop.append": "space",
  "codexPathDrop.smartDelayMs": 90
}
```

| Setting | Values | Default | Description |
| --- | --- | --- | --- |
| `codexPathDrop.pathMode` | `absolute`, `relative` | `absolute` | Controls whether copied paths are absolute or workspace-relative. |
| `codexPathDrop.wrapStyle` | `none`, `quotes`, `backticks`, `shellEscape` | `none` | Controls how copied paths are wrapped. |
| `codexPathDrop.append` | `none`, `space`, `newline` | `space` | Controls what is appended after copied path payloads. |
| `codexPathDrop.smartDelayMs` | number | `90` | Delay before **Add to Codex** removes its temporary invalid path suffix. |

**Add to Codex** uses a fixed path payload: raw absolute paths, no quotes or shell escaping, one path per line, and no automatic submit. Multi-select insertion uses a soft line break between paths instead of sending separate Enter presses. Path formatting settings remain relevant for **Copy Path**.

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

If your Codex CLI build still converts paths into `[Image #]`, increase `codexPathDrop.smartDelayMs`.

## Limitations

- The extension targets Codex CLI running in a VS Code terminal. It does not modify the official Codex webview or desktop app.
- The extension can only send text to the current active VS Code terminal. If no terminal is active, it prompts you to open or focus one.
- It sends paths to `vscode.window.activeTerminal`; it does not detect whether that terminal is running Codex.
- It sends folder paths as folder paths. It does not scan, expand, upload, or summarize folder contents.
- Some editor preview surfaces may not support VS Code extension context menu contributions.

## Development

```bash
npm ci
npm run check
npm run compile
```

Run the extension in VS Code:

1. Open this repository in VS Code.
2. Press `F5`.
3. In the Extension Development Host window, open a terminal and test the Explorer or editor context menu.

Package a local VSIX:

```bash
npm run package:vsix
```

## Publishing

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for GitHub release and VS Code Marketplace preparation steps.

## Privacy

This extension does not upload files and does not send file contents anywhere. It formats local file and folder paths and writes those path strings to the active VS Code terminal or clipboard.

## License

MIT
