import * as vscode from 'vscode';
import { spawnSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

function resolveFormatterPath(
  context: vscode.ExtensionContext,
  document: vscode.TextDocument
): string {
  const config = vscode.workspace.getConfiguration('fracturedJsonFormat');
  const configuredPath = config.get<string>('formatterPath');

  if (configuredPath && configuredPath.trim().length > 0) {
    return configuredPath;
  }

  const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
  if (workspaceFolder) {
    return path.resolve(
      workspaceFolder.uri.fsPath,
      'target',
      'release',
      'fractured-json-format'
    );
  }

  return path.resolve(context.extensionPath, '..', 'target', 'release', 'fractured-json-format');
}

function formatWithCli(input: string, formatterPath: string): { output?: string; error?: string } {
  if (!fs.existsSync(formatterPath)) {
    return {
      error: `Formatter not found at ${formatterPath}. Build it with: cargo build --release`,
    };
  }

  const result = spawnSync(formatterPath, [], {
    input,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });

  if (result.error) {
    return { error: result.error.message };
  }

  if (result.status !== 0) {
    const stderr = typeof result.stderr === 'string' ? result.stderr.trim() : '';
    return { error: stderr || 'Formatter failed with a non-zero exit code.' };
  }

  return { output: result.stdout };
}

export function activate(context: vscode.ExtensionContext): void {
  const provider: vscode.DocumentFormattingEditProvider = {
    provideDocumentFormattingEdits(document) {
      const formatterPath = resolveFormatterPath(context, document);
      const input = document.getText();

      const result = formatWithCli(input, formatterPath);
      if (result.error) {
        void vscode.window.showErrorMessage(result.error);
        return [];
      }

      if (result.output === input) {
        return [];
      }

      const fullRange = new vscode.Range(
        new vscode.Position(0, 0),
        document.lineAt(document.lineCount - 1).range.end
      );

      return [vscode.TextEdit.replace(fullRange, result.output ?? '')];
    },
  };

  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider({ language: 'json' }, provider)
  );
}

export function deactivate(): void {}
