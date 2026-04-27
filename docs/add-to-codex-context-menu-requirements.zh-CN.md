# Add to Codex 右键菜单化改造需求文档

## 1. 文档信息

| 项目 | 内容 |
| --- | --- |
| 文档状态 | 已确认 |
| 创建日期 | 2026-04-27 |
| 适用项目 | Codex Path Drop VS Code Extension |
| 目标版本 | 待定 |
| 需求来源 | 用户希望移除侧边栏 Drop View，并通过 VS Code 右键菜单把文件或文件夹路径加入当前 Codex 终端会话 |

## 2. 背景

当前扩展 `Codex Path Drop` 的核心能力是把本地图片路径发送到 VS Code 当前 active terminal 中的 Codex CLI 会话，避免图片被 Codex 作为附件上传。

当前产品入口主要包括：

- Explorer 侧边栏中的 `Codex Path Drop` 视图，用于拖拽本地图片文件。
- Explorer 图片文件右键菜单中的 `Add to Codex`。
- 复制路径相关命令。

用户现在希望取消左侧侧边栏的 `Codex Path Drop` 视图入口，改为通过 VS Code 文件右键菜单完成路径添加，降低左侧栏占用，并让操作更贴近文件本身。

## 3. 目标

本次改造目标如下：

1. 彻底移除 VS Code 左侧 Explorer 区域中的 `Codex Path Drop` 视图入口。
2. 保留并强化 `Add to Codex` 作为主要使用入口。
3. 让用户可以在 VS Code 中右键任意文件或文件夹，并通过 `Add to Codex` 把路径插入当前 active terminal。
4. 支持 Explorer 多选文件或文件夹后一次性插入多个路径。
5. 插入内容使用原始绝对路径，每个路径独占一行。
6. 不自动提交终端输入，用户自行按 Enter 提交给 Codex。
7. 不校验 active terminal 是否正在运行 Codex，只要存在 active terminal 就发送文本。

## 4. 非目标

以下内容不属于本次需求范围：

- 不实现文件内容读取、上传、解析或摘要。
- 不递归展开文件夹内容。
- 不增加对 Codex 官方 WebView、桌面应用或非 VS Code 终端的集成。
- 不自动识别或管理多个 Codex 会话。
- 不在发送后自动按 Enter。
- 不对路径进行 shell 转义、引号包裹或格式化为命令参数。
- 不要求继续保留拖拽 Drop View 作为隐藏功能或配置项。

## 5. 用户场景

### 5.1 从 Explorer 添加单个文件

用户在 VS Code Explorer 中右键任意文件，选择 `Add to Codex`。扩展把该文件的绝对路径插入当前 active terminal，等待用户继续输入说明或手动按 Enter。

### 5.2 从 Explorer 添加多个文件或文件夹

用户在 VS Code Explorer 中多选若干文件和文件夹，右键选择 `Add to Codex`。扩展把所有选中项的绝对路径按行插入当前 active terminal。

示例：

```text
/Users/hanliang/Desktop/project/assets/a.png
/Users/hanliang/Desktop/project/docs/spec.md
/Users/hanliang/Desktop/project/src
```

### 5.3 从已打开文件添加路径

用户已在编辑器中打开某个文件，希望在编辑器相关右键入口中选择 `Add to Codex`，把该文件绝对路径插入当前 active terminal。

需要尽可能覆盖 VS Code 允许扩展贡献菜单的编辑器相关入口，例如编辑器标题区域或编辑器上下文菜单。若 VS Code 内置预览器的内容区域不开放右键菜单贡献点，则该区域不作为硬性验收项。

### 5.4 没有 active terminal

用户点击 `Add to Codex` 时，如果 VS Code 当前没有 active terminal，扩展应展示明确提示，告知用户需要先打开或聚焦一个终端。

本需求不要求自动创建终端。

## 6. 功能需求

### 6.1 移除侧边栏 Drop View

必须移除以下用户可见入口：

- Explorer 侧边栏中的 `Codex Path Drop` 视图。
- 该视图的 Welcome 内容。
- 与该视图专属标题区相关的用户入口。

实现时应同步清理对应的 VS Code contribution 配置，避免扩展安装后仍在左侧栏显示 `CODEX PATH DROP` 区块。

### 6.2 右键菜单入口

必须提供命令文案固定为：

```text
Add to Codex
```

菜单入口要求：

- Explorer 文件树右键菜单必须支持。
- Explorer 文件树中文件和文件夹都必须显示。
- Explorer 文件树多选时必须支持。
- 已打开文件的编辑器相关右键菜单尽可能支持。

菜单不应限制为图片扩展名。只要资源是本地 `file` scheme，即可作为候选项。

### 6.3 支持资源类型

必须支持：

- 任意本地文件。
- 任意本地文件夹。
- 文件和文件夹混合多选。

文件夹处理规则：

- 只发送文件夹自身绝对路径。
- 不扫描文件夹内容。
- 不递归展开子目录。

非本地资源处理规则：

- 非 `file` scheme 的资源不应发送。
- 如用户从不支持的上下文触发命令且无法取得本地文件路径，应展示简短提示。

### 6.4 终端发送目标

发送目标为：

```text
vscode.window.activeTerminal
```

规则：

- 如果存在 active terminal，直接向该终端插入文本。
- 不判断该终端是否运行 Codex。
- 不在多个终端之间弹出选择器。
- 不创建新的 Codex terminal。
- 如果没有 active terminal，提示用户先打开或聚焦一个终端。

### 6.5 路径格式

路径格式必须满足：

- 使用绝对路径。
- 使用原始路径字符串。
- 不使用相对路径。
- 不添加引号。
- 不添加反引号。
- 不做 shell escape。
- 不添加额外说明文字。

示例：

```text
/Users/hanliang/Desktop/my image.png
```

即使路径中包含空格，也保持原始绝对路径。

### 6.6 多路径格式

多选时，每个路径独占一行。

示例：

```text
/Users/hanliang/Desktop/a.png
/Users/hanliang/Desktop/b.pdf
/Users/hanliang/Desktop/folder
```

顺序要求：

- 优先保持 VS Code 传入的多选顺序。
- 如 VS Code 未保证顺序，不额外承诺排序规则。
- 必须去重，避免同一路径重复插入。

### 6.7 提交行为

点击 `Add to Codex` 后：

- 只把路径文本插入当前 active terminal 输入区。
- 不自动按 Enter。
- 不触发命令执行。
- 用户可以继续输入说明或自行按 Enter。

### 6.8 与现有配置的关系

本需求指定的 `Add to Codex` 行为是明确产品规则，应优先于旧配置中的可变格式能力：

- `pathMode` 对 `Add to Codex` 应固定为绝对路径。
- `wrapStyle` 对 `Add to Codex` 应固定为 `none`。
- `append` 对 `Add to Codex` 应满足多路径换行需求，并且不自动提交。
- `autoSubmit` 对 `Add to Codex` 应固定为 `false`。

是否保留这些配置给其他命令使用，可在实现阶段根据代码结构决定；但不得影响本需求定义的右键菜单行为。

### 6.9 复制路径能力

当前扩展已有复制路径能力。本次需求不要求新增、删除或改造复制路径能力。

如实现过程中发现复制路径入口仍只支持图片，可作为后续独立优化，不纳入本需求验收。

## 7. 交互与提示

### 7.1 成功反馈

路径插入成功后，可以使用短暂状态栏消息反馈，例如：

```text
Add to Codex: inserted 3 paths into active terminal.
```

反馈不得打断用户输入流程。

### 7.2 无 active terminal

当没有 active terminal 时，应显示 warning message。

建议文案：

```text
No active terminal. Open or focus a terminal before using Add to Codex.
```

### 7.3 无可用本地路径

当命令无法解析出本地文件或文件夹路径时，应显示 warning message。

建议文案：

```text
No local file or folder path was selected.
```

## 8. 技术约束与实现建议

### 8.1 VS Code 菜单贡献点

建议使用 VS Code `package.json` 的 `contributes.menus` 配置：

- `explorer/context`：覆盖 Explorer 文件树右键。
- `editor/context`：覆盖编辑器内容区域右键，实际可用性取决于资源类型和 VS Code 内置编辑器行为。
- `editor/title/context`：覆盖编辑器标题或标签相关右键入口。

Explorer 场景必须作为核心验收路径。

### 8.2 命令参数

Explorer 右键菜单触发命令时，VS Code 会把当前资源 URI 作为参数传入。多选场景通常会传入当前 URI 和 selected URI 列表。

实现应兼容：

- 单个 `vscode.Uri`。
- 多个 `vscode.Uri[]`。
- 命令从编辑器上下文触发时，通过 active editor document URI 回退获取路径。

### 8.3 现有代码调整方向

现有实现中存在图片过滤逻辑和 Drop View 相关逻辑。实现时需要重点处理：

- 移除或停用 Drop View 的 Tree View、Drag and Drop Controller、view activation event。
- 将 `filterImageUris` 类逻辑调整为本地 file URI 去重过滤。
- 将 `noImages` 一类状态改为更通用的 `noPaths` 或 `noLocalPaths`。
- 将成功提示从 `image path(s)` 改为 `path(s)`。
- 确保 `Add to Codex` 不再受图片扩展名 when clause 限制。

### 8.4 终端插入方式

本需求只要求最终文本进入 active terminal 输入区，不要求改变底层插入策略。

但由于当前 smart 模式是为避免图片路径被 Codex CLI 自动转为附件而设计，且本需求扩展为任意文件和文件夹，需在实现时确认：

- 使用 smart 模式是否仍适合所有文件类型和文件夹。
- 多路径逐行插入时是否能保持最终输入区中的换行。
- 不自动 Enter 的行为是否稳定。

如 smart 模式对任意文件不再必要，可以仅对图片路径保留特殊处理，或为 `Add to Codex` 使用更直接且稳定的插入方式。最终以验收标准为准。

## 9. 验收标准

### 9.1 侧边栏

- 安装或调试扩展后，Explorer 左侧不再显示 `CODEX PATH DROP` 视图区块。
- 命令面板或 UI 中不应再出现专用于打开 Drop View 的入口。

### 9.2 Explorer 单选文件

- 右键任意本地文件，菜单中显示 `Add to Codex`。
- 点击后，该文件绝对路径被插入 active terminal。
- 插入后不会自动提交。

### 9.3 Explorer 单选文件夹

- 右键任意本地文件夹，菜单中显示 `Add to Codex`。
- 点击后，该文件夹绝对路径被插入 active terminal。
- 不递归插入文件夹内文件。

### 9.4 Explorer 多选

- 多选多个文件和文件夹后右键，菜单中显示 `Add to Codex`。
- 点击后，所有选中项绝对路径插入 active terminal。
- 每个路径独占一行。
- 不自动提交。

### 9.5 路径格式

- 插入路径为绝对路径。
- 路径中包含空格时，不加引号、不转义。
- 不出现相对路径、命令包装、额外说明文本。

### 9.6 编辑器入口

- 对已打开的本地文件，能在 VS Code 支持的编辑器相关右键入口中使用 `Add to Codex`。
- 点击后插入该文件绝对路径。
- 如 VS Code 内置预览内容区域不支持扩展菜单，不视为验收失败，但需在实现说明中注明实际覆盖范围。

### 9.7 无 active terminal

- 没有 active terminal 时点击 `Add to Codex`，不会报错。
- 用户看到明确提示。
- 扩展不自动创建新终端。

### 9.8 非 Codex active terminal

- 当前 active terminal 即使不是 Codex，也会收到路径文本。
- 扩展不做 Codex 进程识别或阻止。

## 10. 测试建议

### 10.1 手动测试

建议至少覆盖以下用例：

| 编号 | 场景 | 预期 |
| --- | --- | --- |
| T1 | Explorer 右键 `.png` 文件 | 插入绝对路径，不自动提交 |
| T2 | Explorer 右键 `.md` 文件 | 插入绝对路径，不自动提交 |
| T3 | Explorer 右键无扩展名文件 | 插入绝对路径，不自动提交 |
| T4 | Explorer 右键文件夹 | 插入文件夹绝对路径，不递归 |
| T5 | Explorer 多选文件和文件夹 | 每行一个绝对路径 |
| T6 | 路径包含空格 | 保持原始路径，不加引号 |
| T7 | active terminal 是普通 shell | 仍插入路径文本 |
| T8 | 没有 active terminal | 显示提示，不创建终端 |
| T9 | 已打开文本文件的编辑器入口 | 插入当前文件绝对路径 |
| T10 | 已打开图片预览的编辑器入口 | 能覆盖的菜单入口正常插入；无法覆盖内容区时记录限制 |

### 10.2 自动化或静态检查

建议至少运行：

```bash
npm run check
npm run compile
```

如项目后续增加测试框架，应补充命令解析、URI 过滤和 payload 构建相关单元测试。

## 11. 发布与文档影响

实现完成后，需要同步更新：

- `README.md`
- `README.zh-CN.md`
- `CHANGELOG.md`
- `package.json` 中 description、keywords、contributes、activationEvents 等与 Drop View 或图片限制相关的描述。

如发布 VSIX，需要重新执行项目既有打包流程。

## 12. 风险与待确认事项

### 12.1 编辑器内容区域右键支持范围

VS Code 对内置图片预览或特殊编辑器内容区域的右键菜单贡献能力可能有限。若无法在内容区域直接显示 `Add to Codex`，应至少支持 Explorer 和编辑器标题/标签相关入口，并在实现说明中记录限制。

### 12.2 smart 模式对任意路径的影响

当前 smart 模式主要服务于图片路径，避免 Codex CLI 把图片路径识别为附件。本需求扩展到任意文件和文件夹后，应验证 smart 模式不会破坏文件夹路径、多行路径和带空格路径。

### 12.3 旧配置与新固定行为的兼容

当前扩展已有 path format 相关配置。本需求要求 `Add to Codex` 使用固定格式。实现时需要避免用户旧配置导致新右键菜单行为偏离验收标准。

## 13. 最终确认口径

本需求确认后的实现原则为：

```text
用户在 VS Code 里右键本地文件或文件夹，点击 Add to Codex，扩展把这些资源的原始绝对路径按每行一个插入当前 active terminal；不自动提交；左侧 Codex Path Drop 视图不再存在。
```
