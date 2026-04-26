# Contributing

Thanks for helping improve Codex Path Drop.

## Development Setup

```bash
npm ci
npm run check
npm run compile
```

To run the extension locally:

1. Open this repository in VS Code.
2. Press `F5`.
3. Test the extension in the Extension Development Host window.

## Before Opening a Pull Request

Run:

```bash
npm run validate
```

If your change affects packaging, also run:

```bash
npm run package:vsix
```

## Scope

Good contributions include:

- Improvements to path parsing and formatting.
- Fixes for VS Code Explorer drag-and-drop behavior.
- Better handling of Codex CLI terminal insertion edge cases.
- Documentation improvements.

Please keep the extension focused on sending local path text to Codex CLI. It should not upload image contents or modify the official Codex UI.

## Commit Style

Use short, concrete commit messages. Examples:

- `Add Explorer Add to Codex command`
- `Avoid Codex image attachment detection`
- `Document publishing workflow`
