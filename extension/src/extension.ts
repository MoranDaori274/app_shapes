import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext): void {
  const provider: vscode.McpServerDefinitionProvider = {
    provideMcpServerDefinitions: () =>
      [
        new vscode.McpStdioServerDefinition(
          "app_shapes",
          process.execPath,
          [vscode.Uri.joinPath(context.extensionUri, "dist", "server.cjs").fsPath, "--stdio"],
          {
            ELECTRON_RUN_AS_NODE: "1",
            APP_SHAPES_RESOURCE_DIR: vscode.Uri.joinPath(context.extensionUri, "dist").fsPath,
          },
          "2.1.0",
        ),
      ],
  };

  context.subscriptions.push(
    vscode.lm.registerMcpServerDefinitionProvider("app_shapes", provider),
  );
}

export function deactivate(): void {}
