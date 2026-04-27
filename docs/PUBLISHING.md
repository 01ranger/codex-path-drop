# Publishing Guide

[简体中文](PUBLISHING.zh-CN.md)

This document covers the steps needed before publishing Codex Path Drop as a public GitHub project or a VS Code Marketplace extension.

## 1. Confirm Project Metadata

Update `package.json` before publishing if needed:

- `publisher`: your VS Code Marketplace publisher ID.
- `repository.url`: your GitHub repository URL.
- `homepage`: your GitHub README URL.
- `bugs.url`: your GitHub issue tracker URL.

The current defaults assume:

```text
https://github.com/01ranger/codex-path-drop
```

## 2. Run Validation

```bash
npm ci
npm run validate
npm audit --omit=dev
```

`npm audit --omit=dev` checks runtime dependencies. This extension has no production npm dependencies.

## 3. Build a VSIX

```bash
npm run package:vsix
```

Install it locally:

```bash
code --install-extension codex-path-drop-0.0.11.vsix --force
```

Reload VS Code and test:

- Explorer context menu: **Add to Codex**
- Editor context menu: **Add to Codex** where VS Code exposes the local file resource
- Clipboard fallback: **Copy Path**

## 4. Create a GitHub Release

1. Update `CHANGELOG.md`.
2. Commit all source changes.
3. Create a tag:

```bash
git tag v0.0.11
git push origin main --tags
```

4. Attach the generated `.vsix` file to the GitHub release.

## 5. Publish to VS Code Marketplace

Create a Marketplace publisher if you do not already have one, then make sure `package.json` uses that publisher ID.

```bash
npx vsce login <publisher>
npm run package:vsix
npx vsce publish
```

## 6. Release Checklist

- README links are correct.
- `publisher` is correct.
- `repository`, `homepage`, and `bugs` URLs are correct.
- `CHANGELOG.md` includes the release.
- `npm run validate` passes.
- The generated VSIX installs in a clean VS Code window.
- Right-clicking local files and folders inserts raw absolute paths, not `[Image #]`.
