# Add to Codex 右键菜单化改造最佳实践执行计划

## 1. 文档信息

| 项目 | 内容 |
| --- | --- |
| 文档状态 | 已执行 |
| 创建日期 | 2026-04-27 |
| 适用项目 | Codex Path Drop VS Code Extension |
| 关联需求 | `docs/add-to-codex-context-menu-requirements.zh-CN.md` |
| 执行目标 | 按需求把路径添加入口从左侧 Drop View 改造为右键菜单主入口 |

## 2. 执行原则

本计划遵循以下原则：

1. 需求文档优先：以 `docs/add-to-codex-context-menu-requirements.zh-CN.md` 作为唯一需求来源。
2. 小步变更：先清理入口和贡献点，再重构命令逻辑，最后更新文档和发布材料。
3. 行为可验证：每个关键行为都必须能通过手动测试或静态检查验证。
4. 不扩大范围：不读取文件内容，不上传文件，不递归文件夹，不增加会话选择器。
5. 保守清理：彻底删除 Drop View 用户入口，但避免误删仍有价值的通用终端发送能力。
6. 固定核心行为：`Add to Codex` 必须固定使用原始绝对路径、每行一个、不自动提交，不受旧格式配置影响。

## 3. 实施范围

### 3.1 必须修改

| 文件 | 预期修改 |
| --- | --- |
| `package.json` | 移除 Drop View 相关 contribution；调整菜单 contribution；调整 activationEvents；更新描述中与图片和拖拽相关的内容 |
| `src/extension.ts` | 移除 Tree View 与 Drag and Drop Controller；改造 `Add to Codex` 命令；支持任意本地文件和文件夹；固定路径 payload 格式 |
| `README.md` | 更新英文使用说明、功能列表、限制说明 |
| `README.zh-CN.md` | 更新中文使用说明、功能列表、限制说明 |
| `CHANGELOG.md` | 记录本次行为变更 |

### 3.2 可能修改

| 文件 | 判断标准 |
| --- | --- |
| `dist/extension.js` | 如果项目当前提交策略包含编译产物，则随 `npm run compile` 更新 |
| `dist/extension.js.map` | 如果更新 `dist/extension.js`，同步更新 source map |
| `.vscode/launch.json` | 仅当调试配置无法覆盖新测试路径时修改 |

### 3.3 不应修改

| 范围 | 原因 |
| --- | --- |
| VSIX 历史包 | 已发布或历史构建产物，不应为本需求重写 |
| 发布配置与 Marketplace 账号信息 | 本需求不涉及发布凭据或发布目标变更 |
| 文件内容读取逻辑 | 本需求只发送路径，不处理文件内容 |

## 4. 阶段一：基线确认

### 4.1 检查工作区状态

执行前先运行：

```bash
git status --short
```

要求：

- 明确当前未提交变更。
- 不覆盖用户已有改动。
- 如果已有无关改动，只在最终汇报中说明，不做回退。

### 4.2 梳理当前入口

检查 `package.json`：

- `activationEvents` 中是否存在 `onView:codexPathDrop.dropView`。
- `contributes.views` 是否注册 `codexPathDrop.dropView`。
- `contributes.viewsWelcome` 是否注册 Drop View 欢迎内容。
- `contributes.menus.view/title` 是否存在只服务于 Drop View 的命令。
- `contributes.menus.explorer/context` 是否仍限制图片扩展名。

检查 `src/extension.ts`：

- `CodexPathDropTreeProvider`。
- `CodexPathDropDragAndDropController`。
- `getImageUrisFromDataTransfer`。
- `filterImageUris`。
- `imageExtensions`。
- `lastDroppedUris`。
- `copyLastPathsToClipboard`。

产出：

- 确认哪些代码只服务 Drop View。
- 确认哪些代码是可复用的通用路径发送能力。

### 4.3 建立当前编译基线

执行：

```bash
npm run check
npm run compile
```

目的：

- 确认变更前项目可编译。
- 如果基线失败，先记录失败原因，再决定是否继续实现。

## 5. 阶段二：技术方案确认

### 5.1 命令边界

保留命令：

```text
codexPathDrop.addToCodex
```

该命令作为本次需求的主入口，固定执行以下行为：

- 收集本地 `file` scheme URI。
- 转为原始绝对路径。
- 去重。
- 多个路径以 `\n` 拼接。
- 不添加尾随 `\n`。
- 不自动提交。
- 发送到 `vscode.window.activeTerminal`。

### 5.2 URI 收集策略

命令处理应兼容以下来源：

1. Explorer 单选传入的 `uri`。
2. Explorer 多选传入的 `selectedUris`。
3. 编辑器菜单传入的 `uri`。
4. 没有 URI 参数时，回退到 `vscode.window.activeTextEditor?.document.uri`。

建议封装为：

```text
getCommandUris(uri, selectedUris)
filterLocalFileUris(uris)
```

要求：

- 只接受 `uri.scheme === "file"`。
- 文件和文件夹都允许。
- 不按扩展名过滤。
- 以平台敏感规则去重：Windows 上大小写不敏感，其他平台大小写敏感。

### 5.3 Payload 构建策略

建议为 `Add to Codex` 新增独立构建逻辑，不复用可配置格式：

```text
buildAddToCodexPayload(uris) => uris.map(uri => uri.fsPath).join("\n")
```

原因：

- 需求要求绝对路径、原始路径、不加引号、不转义。
- 旧配置 `pathMode`、`wrapStyle`、`append`、`autoSubmit` 不应改变本命令行为。

### 5.4 终端插入策略

主流程：

1. 获取 `vscode.window.activeTerminal`。
2. 如果不存在，显示 warning message，并停止。
3. 如果存在，调用终端插入逻辑。
4. 不调用自动创建终端逻辑。
5. 不检查终端进程是否为 Codex。

需要重点验证多行 payload 的终端行为：

- `terminal.sendText(payload, false)` 是否会在 Codex CLI 中保持多行输入且不提交。
- `terminal.sendText(payload, false)` 在普通 shell 中可能因中间 `\n` 触发命令执行；需求要求仍发送到 active terminal，但验收重点应确认没有额外尾随 Enter。
- 如果 Codex CLI 中多行直接发送行为不稳定，需要评估是否改用 VS Code 粘贴动作或其他更接近真实 paste 的方式。

执行前必须把这个点作为技术风险验证项，而不是实现后才发现。

### 5.5 菜单贡献策略

`package.json` 中建议配置：

- `explorer/context`：必须支持本地文件和文件夹。
- `editor/context`：尽可能覆盖编辑器正文右键。
- `editor/title/context`：尽可能覆盖编辑器标题或标签相关右键。

when clause 原则：

```text
resourceScheme == file
```

不再使用图片扩展名过滤。

菜单文案固定：

```text
Add to Codex
```

### 5.6 Drop View 删除策略

必须删除或停用：

- `contributes.views.explorer` 中的 `codexPathDrop.dropView`。
- `contributes.viewsWelcome` 中的 Drop View 内容。
- `activationEvents` 中的 `onView:codexPathDrop.dropView`。
- `src/extension.ts` 中创建 Tree View 的代码。
- Drop View 专属 `TreeDataProvider`。
- Drop View 专属 `TreeDragAndDropController`。
- Drop View 专属 `copyLastPathsToClipboard` 入口，如果没有其他入口依赖。

保留判断：

- 如果 `copyPathToClipboard` 仍有 Explorer 右键入口，可独立保留。
- 如果 `sendPathToTerminal` 已成为 `Add to Codex` 的重复旧入口，应评估是否保留命令面板兼容；若保留，行为不应影响 `Add to Codex` 验收。

## 6. 阶段三：代码实施步骤

### 6.1 更新 `package.json`

步骤：

1. 移除 `onView:codexPathDrop.dropView` activation event。
2. 保留 `onCommand:codexPathDrop.addToCodex`。
3. 根据实际保留命令，调整其他 activation event。
4. 删除 `contributes.views` 中的 Drop View。
5. 删除 `contributes.viewsWelcome`。
6. 删除只服务 Drop View 的 `view/title` 菜单项。
7. 把 `explorer/context` 中 `Add to Codex` 的 when clause 改为本地文件资源。
8. 增加 `editor/context` 和 `editor/title/context` 的 `Add to Codex` 菜单贡献。
9. 更新 description、keywords 中与只支持图片、拖拽视图强绑定的描述。

检查点：

- `CODEX PATH DROP` 不应再由 package contribution 注册。
- `Add to Codex` 不应再受图片扩展名限制。

### 6.2 重构 `src/extension.ts` 注册逻辑

步骤：

1. 移除 `createTreeView` 调用。
2. 移除 Tree Provider 和 Drag and Drop Controller 实例化。
3. 将 `addToCodex` 注册为独立命令。
4. 命令内部调用新的 URI 收集、过滤、payload 构建和终端插入函数。
5. 成功后显示短暂状态栏消息。
6. 无 active terminal 时显示 warning message。
7. 无可用路径时显示 warning message。

建议结果结构：

```text
activate()
  registerCommand("codexPathDrop.addToCodex", ...)

getCommandUris(...)
filterLocalFileUris(...)
buildAddToCodexPayload(...)
sendPayloadToActiveTerminal(...)
showSendResult(...)
```

### 6.3 清理图片限定逻辑

步骤：

1. 删除 `imageExtensions`。
2. 删除 `isImagePath`。
3. 将 `filterImageUris` 改为 `filterLocalFileUris`。
4. 将 `noImages` 状态改为 `noLocalPaths`。
5. 将提示文案中的 `image` 改为 `path` 或 `local file or folder path`。

检查点：

- `.md`、无扩展名文件、文件夹都能通过过滤。
- 非 `file` scheme 不会发送。

### 6.4 固定 `Add to Codex` 行为

步骤：

1. 为 `Add to Codex` 使用独立 payload builder。
2. 忽略 `pathMode`、`wrapStyle`、`append`、`autoSubmit`。
3. 多路径使用 `\n` 分隔。
4. payload 末尾不额外追加换行或空格。
5. `terminal.sendText` 的 `shouldExecute` 必须为 `false`。

检查点：

- 路径包含空格时仍为原始路径。
- 不出现引号、反引号、shell escape。
- 不自动提交最后一行。

### 6.5 处理旧命令与配置

建议策略：

- `codexPathDrop.addToCodex`：严格按新需求执行。
- `codexPathDrop.sendPathToTerminal`：如保留，建议复用新行为，避免两个发送命令表现不一致。
- `codexPathDrop.copyPathToClipboard`：可继续按旧配置复制，也可后续独立改造为支持任意路径；本需求不强制。
- `codexPathDrop.copyLastPathsToClipboard`：如果只依赖 Drop View 的最近拖拽记录，建议移除命令贡献和实现，避免保留无入口的陈旧能力。
- `codexPathDrop.*` 配置：如果发送路径主流程不再使用，应评估 README 中是否保留；避免文档承诺与实际行为不一致。

决策要求：

- 任何保留的旧命令不得重新引入 Drop View。
- 任何保留的旧配置不得影响 `Add to Codex`。

## 7. 阶段四：文档更新

### 7.1 更新 README

`README.md` 和 `README.zh-CN.md` 必须同步更新：

- 产品描述从 “Drop image files into a side view” 改为 “Use context menus to send local file or folder paths”。
- 功能列表删除 Drop View 与拖拽描述。
- 功能列表说明支持任意本地文件和文件夹。
- 使用方法改为右键文件或文件夹选择 `Add to Codex`。
- 限制说明保留“只发送路径，不读取文件内容”。
- 如果编辑器内容区右键有覆盖限制，应写入限制说明。

### 7.2 更新 CHANGELOG

记录：

- Removed Explorer side Drop View.
- Expanded `Add to Codex` from image files to local files and folders.
- Added multi-selection path insertion with one path per line.
- Changed `Add to Codex` to fixed raw absolute path insertion.

### 7.3 检查发布文档

检查 `docs/PUBLISHING.md` 和 `docs/PUBLISHING.zh-CN.md`：

- 如果发布流程未变化，不修改。
- 如果版本号或打包命令需要同步说明，再做最小更新。

## 8. 阶段五：验证计划

### 8.1 静态验证

必须执行：

```bash
npm run check
npm run compile
```

建议执行：

```bash
npm run validate
```

如执行失败：

- 先定位是否由本次改造引入。
- 修复本次引入的问题。
- 如果是既有问题，记录并向用户说明。

### 8.2 Contribution 验证

检查 `package.json`：

- 不存在 `codexPathDrop.dropView` view contribution。
- 不存在 `viewsWelcome` 指向 Drop View。
- 不存在 `onView:codexPathDrop.dropView`。
- `explorer/context` 中 `Add to Codex` 使用 `resourceScheme == file`。
- 编辑器相关菜单 contribution 已添加，且不限制图片扩展名。

### 8.3 Extension Development Host 手动验证

在 VS Code 中按 `F5` 启动 Extension Development Host，覆盖以下用例：

| 编号 | 操作 | 预期 |
| --- | --- | --- |
| M1 | 打开 Explorer | 不显示 `CODEX PATH DROP` 视图区块 |
| M2 | 右键 `.png` 文件 | 显示 `Add to Codex` |
| M3 | 右键 `.md` 文件 | 显示 `Add to Codex` |
| M4 | 右键无扩展名文件 | 显示 `Add to Codex` |
| M5 | 右键文件夹 | 显示 `Add to Codex` |
| M6 | 多选文件和文件夹后右键 | 显示 `Add to Codex` |
| M7 | 点击单文件 `Add to Codex` | active terminal 出现该文件原始绝对路径 |
| M8 | 点击文件夹 `Add to Codex` | active terminal 出现该文件夹原始绝对路径，不递归 |
| M9 | 点击多选 `Add to Codex` | 每行一个原始绝对路径 |
| M10 | 路径含空格 | 不加引号、不转义 |
| M11 | 没有 active terminal | 显示 warning，不创建终端 |
| M12 | active terminal 是普通 shell | 仍发送文本，不做 Codex 校验 |
| M13 | 已打开文本文件的编辑器入口 | 可发送当前文件路径 |
| M14 | 已打开图片预览的编辑器入口 | 能覆盖的菜单入口可发送；无法覆盖内容区则记录限制 |

### 8.4 多行终端行为专项验证

必须专门验证：

- 选中多个路径后，payload 末尾没有额外换行。
- 在 Codex CLI 中，多行 payload 不会被自动提交。
- 如果普通 shell 因中间换行执行前几行，确认这是 terminal 多行文本发送的自然结果，并在最终说明中标注；需求核心是不额外发送最终提交 Enter。

如果 Codex CLI 无法稳定接收多行不提交输入，应暂停合并并重新评估插入方式。

## 9. 阶段六：收尾与发布准备

### 9.1 代码清理

完成实现后检查：

- 无未使用 import。
- 无未使用 type。
- 无 Drop View 残留类名。
- 无面向用户的旧 `image only` 文案残留。
- 无文档中仍指示用户拖拽到 Drop View。

建议搜索：

```bash
rg "dropView|Drop View|Codex Path Drop view|Drag|drag|image file|image path|noImages|filterImageUris"
```

注意：

- 项目名 `Codex Path Drop` 可保留，除非另有重命名需求。
- 历史 CHANGELOG 中旧版本描述可保留。

### 9.2 最终构建

执行：

```bash
npm run validate
```

如需要本地安装测试，再执行：

```bash
npm run package:vsix
code --install-extension codex-path-drop-*.vsix --force
```

打包 VSIX 前应确认是否需要 bump version。

### 9.3 变更说明

最终向用户汇报时应包含：

- 修改了哪些文件。
- Drop View 已移除。
- `Add to Codex` 支持哪些入口。
- 支持文件和文件夹、多选、每行一个路径。
- 是否存在 VS Code 编辑器内容区右键覆盖限制。
- 已运行哪些验证命令。

## 10. 风险控制

| 风险 | 影响 | 控制措施 |
| --- | --- | --- |
| 编辑器内容区菜单无法覆盖所有内置预览器 | 用户可能无法在图片预览内容区右键使用 | 至少覆盖 Explorer 和编辑器标题/标签入口；最终说明实际覆盖范围 |
| 多行 payload 在 terminal 中被解释为提交 | 可能违反“不自动提交”的体验预期 | 先专项验证 Codex CLI 行为；不添加尾随换行；必要时评估 paste 方案 |
| 旧配置影响新行为 | 插入格式偏离需求 | `Add to Codex` 使用独立固定 payload builder |
| 删除 Drop View 后残留 activation 或 menu | 左侧入口仍显示或产生无效命令 | 静态搜索并手动检查 Extension Development Host |
| 任意文件支持后误发送非本地资源 | 行为不可预期 | 严格过滤 `uri.scheme === "file"` |
| 多选 URI 参数兼容性不足 | 只能发送右键点击项，漏掉其他选中项 | 同时处理 `uri`、`selectedUris`、active editor fallback |

## 11. 回滚方案

如果实现后发现关键问题，应按以下顺序回滚：

1. 保留需求文档和执行计划文档。
2. 回滚 `package.json` 中与 Drop View 删除和菜单变更相关的代码改动。
3. 回滚 `src/extension.ts` 中 Tree View 删除和路径过滤改造。
4. 回滚 README、CHANGELOG 中对应描述。
5. 重新运行 `npm run validate`，确认恢复到可构建状态。

注意：

- 不使用破坏性 Git 命令回滚用户改动。
- 如果需要恢复旧行为，应以补丁方式恢复相关文件。

## 12. Definition of Done

本需求完成必须同时满足：

1. Explorer 左侧不再显示 `CODEX PATH DROP` 视图。
2. Explorer 任意本地文件和文件夹右键均可看到 `Add to Codex`。
3. Explorer 多选文件和文件夹后，`Add to Codex` 插入每行一个原始绝对路径。
4. 已打开本地文件在 VS Code 支持的编辑器相关入口中可使用 `Add to Codex`。
5. 插入文本不加引号、不转义、不使用相对路径。
6. 点击后不额外发送最终 Enter。
7. 没有 active terminal 时显示提示且不创建终端。
8. active terminal 不是 Codex 时仍发送文本。
9. README、CHANGELOG 与实际行为一致。
10. `npm run check` 和 `npm run compile` 通过。
11. 实际编辑器右键覆盖范围已在最终实现说明中记录。

## 13. 推荐执行顺序摘要

建议按以下顺序执行：

1. 跑基线检查：`git status --short`、`npm run check`、`npm run compile`。
2. 改 `package.json`：删除 Drop View contribution，扩展右键菜单 contribution。
3. 改 `src/extension.ts`：删除 Drop View 代码，新增通用本地路径发送逻辑。
4. 专项验证多行路径插入行为。
5. 更新 README、README.zh-CN、CHANGELOG。
6. 搜索并清理旧文案和旧符号。
7. 跑 `npm run validate`。
8. 用 Extension Development Host 完成手动验收。
9. 汇报结果和已知限制。
