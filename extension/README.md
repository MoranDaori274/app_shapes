# app_shapes

Private VS Code extension for the `app_shapes` MCP server.

After installation:

1. Open the Command Palette.
2. Run **MCP: List Servers**.
3. Find and start **app_shapes**.
4. Ask Copilot: `Ask me to choose a shape`.

To install locally, package the project and use **Extensions: Install from VSIX...**.

## Public Marketplace Publishing

Before publishing to the public VS Code Marketplace:

1. Create a Marketplace publisher account.
2. Replace `"publisher": "local-app-shapes"` with your publisher ID.
3. Keep a stable extension name and package version.
4. Run `npx @vscode/vsce publish`.
