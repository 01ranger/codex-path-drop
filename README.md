# Codex Path Drop

Codex Path Drop adds a VS Code Explorer side view for sending local image paths to the active terminal. It is intended for Codex CLI workflows where you want the path text inserted into the current prompt instead of uploading an image attachment.

## Usage

1. Open a VS Code terminal and run Codex CLI.
2. In Explorer, open the **Codex Path Drop** view.
3. Drag one or more image files into **Drop file here to send path to terminal**.
4. The extension sends formatted path text to the active terminal without pressing Enter by default.

Explorer fallback commands are available on supported image files:

- **Codex Path Drop: Add to Codex**
- **Codex Path Drop: Send Path to Terminal**
- **Codex Path Drop: Copy Path**

The Explorer context menu shows **Add to Codex** as the primary entry. It sends the image path to the active terminal Codex CLI session without auto-submitting.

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

`pathMode` can be `absolute` or `relative`.

`wrapStyle` can be `none`, `quotes`, `backticks`, or `shellEscape`.

`append` can be `none`, `space`, or `newline`.

Keep `autoSubmit` disabled when inserting paths into Codex CLI chat input.

`terminalInputMode` defaults to `smart`. Smart mode briefly inserts a trailing slash after each image path, then removes it with Backspace. Codex CLI's paste detector sees the temporary invalid path, while the final prompt shows the normal path text.

Use `typewriter` as a slower fallback if your Codex CLI build still detects image paths as attachments. Use `sendText` for VS Code's raw terminal send behavior.
