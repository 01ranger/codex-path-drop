# 发布指南

[English](PUBLISHING.md)

本文档记录把 Codex Path Drop 发布为公开 GitHub 项目或 VS Code Marketplace 扩展前需要做的准备。

## 1. 确认项目元信息

发布前按需更新 `package.json`：

- `publisher`：你的 VS Code Marketplace publisher ID。
- `repository.url`：你的 GitHub 仓库地址。
- `homepage`：你的 GitHub README 地址。
- `bugs.url`：你的 GitHub issue 地址。

当前默认假设仓库是：

```text
https://github.com/01ranger/codex-path-drop
```

## 2. 运行校验

```bash
npm ci
npm run validate
npm audit --omit=dev
```

`npm audit --omit=dev` 检查运行时依赖。这个扩展没有生产 npm 依赖。

## 3. 构建 VSIX

```bash
npm run package:vsix
```

本地安装测试：

```bash
code --install-extension codex-path-drop-0.0.11.vsix --force
```

Reload VS Code 后测试：

- Explorer 右键菜单：**Add to Codex**
- 编辑器右键菜单：在 VS Code 暴露本地文件资源的位置显示 **Add to Codex**
- 剪贴板备用操作：**Copy Path**

## 4. 创建 GitHub Release

1. 更新 `CHANGELOG.md`。
2. 提交全部源码修改。
3. 创建 tag：

```bash
git tag v0.0.11
git push origin main --tags
```

4. 把生成的 `.vsix` 文件上传到 GitHub release。

## 5. 发布到 VS Code Marketplace

如果还没有 Marketplace publisher，先创建一个，然后确认 `package.json` 使用的是这个 publisher ID。

```bash
npx vsce login <publisher>
npm run package:vsix
npx vsce publish
```

## 6. 发布前清单

- README 链接正确。
- `publisher` 正确。
- `repository`、`homepage`、`bugs` URL 正确。
- `CHANGELOG.md` 包含本次版本。
- `npm run validate` 通过。
- 生成的 VSIX 能在干净 VS Code 窗口安装。
- 右键本地文件和文件夹插入的是原始绝对路径，而不是 `[Image #]`。
