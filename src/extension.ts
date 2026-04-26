import * as path from 'node:path';
import * as vscode from 'vscode';

type PathMode = 'absolute' | 'relative';
type WrapStyle = 'none' | 'quotes' | 'backticks' | 'shellEscape';
type AppendMode = 'none' | 'space' | 'newline';
type TerminalInputMode = 'smart' | 'typewriter' | 'sendText';

type PathDropConfig = {
  pathMode: PathMode;
  wrapStyle: WrapStyle;
  append: AppendMode;
  autoSubmit: boolean;
  terminalInputMode: TerminalInputMode;
  smartDelayMs: number;
  typeDelayMs: number;
};

type SendResult =
  | { status: 'sent'; count: number }
  | { status: 'noImages'; count: 0 }
  | { status: 'noTerminal'; count: number };

type DropItem =
  | { kind: 'dropTarget' }
  | { kind: 'path'; uri: vscode.Uri };

const viewType = 'codexPathDrop.dropView';
const explorerTreeMimeType = 'application/vnd.code.tree.explorer';

const imageExtensions = new Set([
  '.avif',
  '.bmp',
  '.gif',
  '.heic',
  '.heif',
  '.ico',
  '.jpeg',
  '.jpg',
  '.png',
  '.svg',
  '.tif',
  '.tiff',
  '.webp'
]);

let lastDroppedUris: vscode.Uri[] = [];

export function activate(context: vscode.ExtensionContext) {
  const treeProvider = new CodexPathDropTreeProvider();
  const dropController = new CodexPathDropDragAndDropController(treeProvider);

  context.subscriptions.push(
    vscode.window.createTreeView(viewType, {
      treeDataProvider: treeProvider,
      dragAndDropController: dropController,
      showCollapseAll: false,
      canSelectMany: true
    }),
    vscode.commands.registerCommand('codexPathDrop.addToCodex', async (uri?: vscode.Uri, selectedUris?: vscode.Uri[]) => {
      const result = await sendUrisToTerminal(getCommandUris(uri, selectedUris));
      showSendResult(result);
      if (result.status === 'sent') {
        treeProvider.refresh();
      }
    }),
    vscode.commands.registerCommand('codexPathDrop.sendPathToTerminal', async (uri?: vscode.Uri, selectedUris?: vscode.Uri[]) => {
      const result = await sendUrisToTerminal(getCommandUris(uri, selectedUris));
      showSendResult(result);
      if (result.status === 'sent') {
        treeProvider.refresh();
      }
    }),
    vscode.commands.registerCommand('codexPathDrop.copyPathToClipboard', async (uri?: vscode.Uri, selectedUris?: vscode.Uri[]) => {
      await copyUrisToClipboard(getCommandUris(uri, selectedUris));
      treeProvider.refresh();
    }),
    vscode.commands.registerCommand('codexPathDrop.copyLastPathsToClipboard', async () => {
      if (lastDroppedUris.length === 0) {
        void vscode.window.showInformationMessage('No dropped image paths to copy yet.');
        return;
      }

      await copyUrisToClipboard(lastDroppedUris);
      treeProvider.refresh();
    })
  );
}

export function deactivate() {}

class CodexPathDropTreeProvider implements vscode.TreeDataProvider<DropItem> {
  private readonly onDidChangeTreeDataEmitter = new vscode.EventEmitter<DropItem | undefined | void>();
  readonly onDidChangeTreeData = this.onDidChangeTreeDataEmitter.event;

  refresh(): void {
    this.onDidChangeTreeDataEmitter.fire();
  }

  getTreeItem(item: DropItem): vscode.TreeItem {
    if (item.kind === 'dropTarget') {
      const treeItem = new vscode.TreeItem('Drop file here to send path to terminal', vscode.TreeItemCollapsibleState.None);
      treeItem.description = 'Drag images from Explorer';
      treeItem.tooltip = 'Drop local image files here to insert their paths into the active terminal.';
      treeItem.iconPath = new vscode.ThemeIcon('cloud-upload');
      treeItem.contextValue = 'codexPathDrop.dropTarget';
      return treeItem;
    }

    const treeItem = new vscode.TreeItem(path.basename(item.uri.fsPath), vscode.TreeItemCollapsibleState.None);
    treeItem.description = path.dirname(item.uri.fsPath);
    treeItem.tooltip = item.uri.fsPath;
    treeItem.resourceUri = item.uri;
    treeItem.contextValue = 'codexPathDrop.path';
    treeItem.command = {
      command: 'codexPathDrop.copyPathToClipboard',
      title: 'Copy Path',
      arguments: [item.uri]
    };
    return treeItem;
  }

  getChildren(item?: DropItem): DropItem[] {
    if (item) {
      return [];
    }

    return [
      { kind: 'dropTarget' },
      ...lastDroppedUris.map((uri): DropItem => ({ kind: 'path', uri }))
    ];
  }
}

class CodexPathDropDragAndDropController implements vscode.TreeDragAndDropController<DropItem> {
  readonly dragMimeTypes: readonly string[] = [];

  readonly dropMimeTypes: readonly string[] = [
    'text/uri-list',
    'text/plain',
    'files',
    explorerTreeMimeType
  ];

  constructor(private readonly treeProvider: CodexPathDropTreeProvider) {}

  async handleDrop(_target: DropItem | undefined, dataTransfer: vscode.DataTransfer, token: vscode.CancellationToken): Promise<void> {
    if (token.isCancellationRequested) {
      return;
    }

    const uris = await getImageUrisFromDataTransfer(dataTransfer);
    if (token.isCancellationRequested) {
      return;
    }

    const result = await sendUrisToTerminal(uris);
    showSendResult(result);
    this.treeProvider.refresh();
  }
}

function getCommandUris(uri?: vscode.Uri, selectedUris?: vscode.Uri[]): vscode.Uri[] {
  const uris = selectedUris && selectedUris.length > 0 ? selectedUris : uri ? [uri] : [];
  return filterImageUris(uris);
}

async function sendUrisToTerminal(uris: vscode.Uri[]): Promise<SendResult> {
  const imageUris = filterImageUris(uris);
  if (imageUris.length === 0) {
    return { status: 'noImages', count: 0 };
  }

  lastDroppedUris = imageUris;

  const terminal = await getOrCreateActiveTerminal();
  if (!terminal) {
    return { status: 'noTerminal', count: imageUris.length };
  }

  const config = getConfig();
  const text = buildPathPayload(imageUris, config, true);

  terminal.show(false);
  await insertTextIntoTerminal(terminal, text, imageUris, config);
  return { status: 'sent', count: imageUris.length };
}

async function copyUrisToClipboard(uris: vscode.Uri[], showMessage = true) {
  const imageUris = filterImageUris(uris);
  if (imageUris.length === 0) {
    void vscode.window.showWarningMessage('Select or drop local image files.');
    return;
  }

  const text = buildPathPayload(imageUris, getConfig(), false);
  await vscode.env.clipboard.writeText(text);
  lastDroppedUris = imageUris;

  if (showMessage) {
    const label = imageUris.length === 1 ? 'path' : 'paths';
    void vscode.window.showInformationMessage(`Copied ${imageUris.length} image ${label}.`);
  }
}

async function getOrCreateActiveTerminal(): Promise<vscode.Terminal | undefined> {
  if (vscode.window.activeTerminal) {
    return vscode.window.activeTerminal;
  }

  const action = await vscode.window.showWarningMessage(
    'No active terminal. Open a terminal before sending paths.',
    'Create Terminal'
  );

  if (action !== 'Create Terminal') {
    return undefined;
  }

  return vscode.window.createTerminal({ name: 'Codex CLI' });
}

function showSendResult(result: SendResult) {
  if (result.status === 'noImages') {
    void vscode.window.showWarningMessage('Drop or select local image files only.');
    return;
  }

  if (result.status === 'noTerminal') {
    void vscode.window.showWarningMessage('No active terminal. Paths are ready to copy from Codex Path Drop.');
    return;
  }

  const label = result.count === 1 ? 'path' : 'paths';
  void vscode.window.setStatusBarMessage(`Codex Path Drop: sent ${result.count} image ${label} to terminal.`, 3500);
}

function getConfig(): PathDropConfig {
  const config = vscode.workspace.getConfiguration('codexPathDrop');
  return {
    pathMode: config.get<PathMode>('pathMode', 'absolute'),
    wrapStyle: config.get<WrapStyle>('wrapStyle', 'none'),
    append: config.get<AppendMode>('append', 'space'),
    autoSubmit: config.get<boolean>('autoSubmit', false),
    terminalInputMode: config.get<TerminalInputMode>('terminalInputMode', 'smart'),
    smartDelayMs: clampNumber(config.get<number>('smartDelayMs', 90), 0, 500),
    typeDelayMs: clampNumber(config.get<number>('typeDelayMs', 4), 0, 100)
  };
}

async function insertTextIntoTerminal(
  terminal: vscode.Terminal,
  text: string,
  uris: vscode.Uri[],
  config: PathDropConfig
): Promise<void> {
  if (config.terminalInputMode === 'sendText') {
    terminal.sendText(text, config.autoSubmit);
    return;
  }

  if (config.terminalInputMode === 'smart') {
    await sendSmartPathsToTerminal(terminal, uris, config);
    return;
  }

  for (const char of text) {
    terminal.sendText(char, false);
    if (config.typeDelayMs > 0) {
      await sleep(config.typeDelayMs);
    }
  }

  if (config.autoSubmit) {
    terminal.sendText('', true);
  }
}

async function sendChunksToTerminal(terminal: vscode.Terminal, chunks: string[], delayMs: number, autoSubmit: boolean): Promise<void> {
  for (let index = 0; index < chunks.length; index += 1) {
    terminal.sendText(chunks[index], false);
    if (delayMs > 0 && index < chunks.length - 1) {
      await sleep(delayMs);
    }
  }

  if (autoSubmit) {
    terminal.sendText('', true);
  }
}

async function sendSmartPathsToTerminal(terminal: vscode.Terminal, uris: vscode.Uri[], config: PathDropConfig): Promise<void> {
  const separator = config.append === 'newline' ? '\n' : ' ';

  for (let index = 0; index < uris.length; index += 1) {
    const formattedPath = formatPath(uris[index], config.pathMode);
    const wrappedPath = wrapPath(formattedPath, config.wrapStyle);
    const tail = index === uris.length - 1 ? appendText(config.append) : separator;

    // A trailing slash makes the pasted candidate an invalid file path, so Codex
    // will not convert it into an image attachment during paste-burst handling.
    terminal.sendText(`${wrappedPath}/`, false);
    if (config.smartDelayMs > 0) {
      await sleep(config.smartDelayMs);
    }
    terminal.sendText('\x7f', false);

    if (tail) {
      terminal.sendText(tail, false);
    }
  }

  if (config.autoSubmit) {
    terminal.sendText('', true);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}

function buildPathPayload(uris: vscode.Uri[], config: PathDropConfig, includeAppend: boolean): string {
  const paths = uris.map((uri) => wrapPath(formatPath(uri, config.pathMode), config.wrapStyle));
  const separator = config.append === 'newline' ? '\n' : ' ';
  const suffix = includeAppend ? appendText(config.append) : '';
  return `${paths.join(separator)}${suffix}`;
}

function appendText(mode: AppendMode): string {
  switch (mode) {
    case 'space':
      return ' ';
    case 'newline':
      return '\n';
    case 'none':
    default:
      return '';
  }
}

function formatPath(uri: vscode.Uri, mode: PathMode): string {
  if (mode === 'absolute') {
    return uri.fsPath;
  }

  const workspaceFolder = vscode.workspace.getWorkspaceFolder(uri);
  if (!workspaceFolder) {
    return uri.fsPath;
  }

  const relativePath = path.relative(workspaceFolder.uri.fsPath, uri.fsPath);
  return relativePath && !relativePath.startsWith('..') && !path.isAbsolute(relativePath) ? relativePath : uri.fsPath;
}

function wrapPath(value: string, style: WrapStyle): string {
  switch (style) {
    case 'quotes':
      return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    case 'backticks':
      return `\`${value.replace(/`/g, '\\`')}\``;
    case 'shellEscape':
      return shellEscape(value);
    case 'none':
    default:
      return value;
  }
}

function shellEscape(value: string): string {
  if (process.platform === 'win32') {
    return `"${value.replace(/"/g, '`"')}"`;
  }

  return `'${value.replace(/'/g, `'\\''`)}'`;
}

async function getImageUrisFromDataTransfer(dataTransfer: vscode.DataTransfer): Promise<vscode.Uri[]> {
  const candidates = new Set<string>();

  for (const [mimeType, item] of dataTransfer) {
    const file = item.asFile();
    if (file?.uri) {
      addCandidate(candidates, file.uri.toString());
    }

    if (shouldReadStringMimeType(mimeType)) {
      collectCandidatesFromRawText(await item.asString(), candidates);
    }

    collectCandidatesFromJson(item.value, candidates);
  }

  return filterImageUris([...candidates].map(toUri).filter((uri): uri is vscode.Uri => !!uri));
}

function shouldReadStringMimeType(mimeType: string): boolean {
  const normalized = mimeType.toLowerCase();
  return normalized === 'text/uri-list'
    || normalized === 'text/plain'
    || normalized === 'downloadurl'
    || normalized === explorerTreeMimeType
    || normalized.startsWith('application/vnd.code.tree.');
}

function collectCandidatesFromRawText(value: string, candidates: Set<string>) {
  if (!value) {
    return;
  }

  for (const part of splitPotentialPathList(value)) {
    addCandidate(candidates, part);
  }

  const parsed = tryParseJson(value);
  if (parsed !== undefined) {
    collectCandidatesFromJson(parsed, candidates);
  }
}

function collectCandidatesFromJson(value: unknown, candidates: Set<string>) {
  if (typeof value === 'string') {
    addCandidate(candidates, value);
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectCandidatesFromJson(item, candidates);
    }
    return;
  }

  if (!value || typeof value !== 'object') {
    return;
  }

  for (const item of Object.values(value)) {
    collectCandidatesFromJson(item, candidates);
  }
}

function splitPotentialPathList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith('#'));
}

function tryParseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function addCandidate(candidates: Set<string>, value: string) {
  const trimmed = value.trim();
  if (trimmed) {
    candidates.add(trimmed);
  }
}

function toUri(value: string): vscode.Uri | undefined {
  try {
    if (value.startsWith('file:')) {
      const uri = vscode.Uri.parse(value);
      return uri.scheme === 'file' ? uri.with({ fragment: '', query: '' }) : undefined;
    }

    if (path.isAbsolute(value)) {
      return vscode.Uri.file(value);
    }
  } catch {
    return undefined;
  }

  return undefined;
}

function filterImageUris(uris: readonly vscode.Uri[]): vscode.Uri[] {
  const seen = new Set<string>();
  const filtered: vscode.Uri[] = [];

  for (const uri of uris) {
    if (uri.scheme !== 'file' || !isImagePath(uri.fsPath)) {
      continue;
    }

    const key = process.platform === 'win32' ? uri.fsPath.toLowerCase() : uri.fsPath;
    if (!seen.has(key)) {
      seen.add(key);
      filtered.push(uri);
    }
  }

  return filtered;
}

function isImagePath(filePath: string): boolean {
  return imageExtensions.has(path.extname(filePath).toLowerCase());
}
