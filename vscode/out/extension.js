"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const child_process_1 = require("child_process");
const fs = require("fs");
const path = require("path");
function resolveFormatterPath(context) {
    const config = vscode.workspace.getConfiguration('fracturedJsonFormat');
    const configuredPath = config.get('formatterPath');
    if (configuredPath && configuredPath.trim().length > 0) {
        return configuredPath;
    }
    return path.resolve(context.extensionPath, '..', 'target', 'release', 'fractured-json-format');
}
function formatWithCli(input, formatterPath) {
    if (!fs.existsSync(formatterPath)) {
        return {
            error: `Formatter not found at ${formatterPath}. Build it with: cargo build --release`,
        };
    }
    const result = (0, child_process_1.spawnSync)(formatterPath, [], {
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
function activate(context) {
    const provider = {
        provideDocumentFormattingEdits(document) {
            const formatterPath = resolveFormatterPath(context);
            const input = document.getText();
            const result = formatWithCli(input, formatterPath);
            if (result.error) {
                void vscode.window.showErrorMessage(result.error);
                return [];
            }
            if (result.output === input) {
                return [];
            }
            const fullRange = new vscode.Range(new vscode.Position(0, 0), document.lineAt(document.lineCount - 1).range.end);
            return [vscode.TextEdit.replace(fullRange, result.output ?? '')];
        },
    };
    context.subscriptions.push(vscode.languages.registerDocumentFormattingEditProvider({ language: 'json' }, provider));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map