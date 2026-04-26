# 贡献指南

感谢你帮助改进 Codex Path Drop。

## 开发环境

```bash
npm ci
npm run check
npm run compile
```

本地运行扩展：

1. 用 VS Code 打开本仓库。
2. 按 `F5`。
3. 在 Extension Development Host 窗口里测试扩展。

## 提交 PR 前

运行：

```bash
npm run validate
```

如果改动影响打包，也运行：

```bash
npm run package:vsix
```

## 项目边界

适合的贡献包括：

- 改进路径解析和格式化。
- 修复 VS Code Explorer 拖拽行为。
- 改进 Codex CLI terminal 插入边界情况。
- 完善文档。

请保持项目聚焦在“把本地路径文本发送给 Codex CLI”。扩展不应该上传图片内容，也不应该修改官方 Codex UI。

## Commit 风格

使用简短、具体的 commit message。示例：

- `Add Explorer Add to Codex command`
- `Avoid Codex image attachment detection`
- `Document publishing workflow`
