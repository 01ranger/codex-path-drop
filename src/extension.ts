import * as path from 'node:path';
import * as vscode from 'vscode';

type PathMode = 'absolute' | 'relative';
type WrapStyle = 'none' | 'quotes' | 'backticks' | 'shellEscape';
type AppendMode = 'none' | 'space' | 'newline';

type PathDropConfig = {
  pathMode: PathMode;
  wrapStyle: WrapStyle;
  append: AppendMode;
  smartDelayMs: number;
};

type SendResult =
  | { status: 'sent'; count: number }
  | { status: 'noLocalPaths'; count: 0 }
  | { status: 'noTerminal'; count: number };

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('codexPathDrop.addToCodex', async (uri?: vscode.Uri, selectedUris?: vscode.Uri[]) => {
      const result = await sendUrisToActiveTerminal(getCommandUris(uri, selectedUris));
      showSendResult(result);
    }),
    vscode.commands.registerCommand('codexPathDrop.sendPathToTerminal', async (uri?: vscode.Uri, selectedUris?: vscode.Uri[]) => {
      const result = await sendUrisToActiveTerminal(getCommandUris(uri, selectedUris));
      showSendResult(result);
    }),
    vscode.commands.registerCommand('codexPathDrop.copyPathToClipboard', async (uri?: vscode.Uri, selectedUris?: vscode.Uri[]) => {
      await copyUrisToClipboard(getCommandUris(uri, selectedUris));
    })
  );
}

export function deactivate() {}

function getCommandUris(uri?: vscode.Uri, selectedUris?: vscode.Uri[]): vscode.Uri[] {
  const commandUris = selectedUris && selectedUris.length > 0
    ? [uri, ...selectedUris].filter((candidate): candidate is vscode.Uri => candidate instanceof vscode.Uri)
    : uri ? [uri] : [];
  if (commandUris.length > 0) {
    return filterLocalFileUris(commandUris);
  }

  const activeEditorUri = vscode.window.activeTextEditor?.document.uri;
  return filterLocalFileUris(activeEditorUri ? [activeEditorUri] : []);
}

async function sendUrisToActiveTerminal(uris: vscode.Uri[]): Promise<SendResult> {
  const localUris = filterLocalFileUris(uris);
  if (localUris.length === 0) {
    return { status: 'noLocalPaths', count: 0 };
  }

  const terminal = vscode.window.activeTerminal;
  if (!terminal) {
    return { status: 'noTerminal', count: localUris.length };
  }

  terminal.show(false);
  await insertAddToCodexPaths(terminal, localUris, getConfig().smartDelayMs);
  return { status: 'sent', count: localUris.length };
}

async function copyUrisToClipboard(uris: vscode.Uri[], showMessage = true) {
  const localUris = filterLocalFileUris(uris);
  if (localUris.length === 0) {
    void vscode.window.showWarningMessage('No local file or folder path was selected.');
    return;
  }

  const text = buildCopyPathPayload(localUris, getConfig());
  await vscode.env.clipboard.writeText(text);

  if (showMessage) {
    const label = localUris.length === 1 ? 'path' : 'paths';
    void vscode.window.showInformationMessage(`Copied ${localUris.length} ${label}.`);
  }
}

function showSendResult(result: SendResult) {
  if (result.status === 'noLocalPaths') {
    void vscode.window.showWarningMessage('No local file or folder path was selected.');
    return;
  }

  if (result.status === 'noTerminal') {
    void vscode.window.showWarningMessage('No active terminal. Open or focus a terminal before using Add to Codex.');
    return;
  }

  const label = result.count === 1 ? 'path' : 'paths';
  void vscode.window.setStatusBarMessage(`Add to Codex: inserted ${result.count} ${label} into active terminal.`, 3500);
}

function getConfig(): PathDropConfig {
  const config = vscode.workspace.getConfiguration('codexPathDrop');
  return {
    pathMode: config.get<PathMode>('pathMode', 'absolute'),
    wrapStyle: config.get<WrapStyle>('wrapStyle', 'none'),
    append: config.get<AppendMode>('append', 'space'),
    smartDelayMs: clampNumber(config.get<number>('smartDelayMs', 90), 0, 500)
  };
}

async function insertAddToCodexPaths(terminal: vscode.Terminal, uris: vscode.Uri[], smartDelayMs: number): Promise<void> {
  if (uris.length === 1) {
    await insertSmartPath(terminal, uris[0].fsPath, smartDelayMs);
    return;
  }

  for (let index = 0; index < uris.length; index += 1) {
    await insertSmartPath(terminal, uris[index].fsPath, smartDelayMs);
    if (index < uris.length - 1) {
      insertSoftLineBreak(terminal);
    }
  }
}

async function insertSmartPath(terminal: vscode.Terminal, filePath: string, smartDelayMs: number): Promise<void> {
  // The temporary slash prevents Codex CLI from converting fast-inserted
  // image paths into attachments; the final terminal text remains a raw path.
  terminal.sendText(`${filePath}/`, false);
  if (smartDelayMs > 0) {
    await sleep(smartDelayMs);
  }
  terminal.sendText('\x7f', false);
}

function insertSoftLineBreak(terminal: vscode.Terminal): void {
  terminal.sendText('\x1b\r', false);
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

function buildCopyPathPayload(uris: vscode.Uri[], config: PathDropConfig): string {
  const paths = uris.map((uri) => wrapPath(formatPath(uri, config.pathMode), config.wrapStyle));
  const separator = config.append === 'newline' ? '\n' : ' ';
  return `${paths.join(separator)}${appendText(config.append)}`;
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

function filterLocalFileUris(uris: readonly vscode.Uri[]): vscode.Uri[] {
  const seen = new Set<string>();
  const filtered: vscode.Uri[] = [];

  for (const uri of uris) {
    if (uri.scheme !== 'file') {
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
