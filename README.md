# MCP App demo: choose a shape

The AI calls the tool `choose-shape`. A host with MCP Apps support (VS Code Copilot, Claude, ChatGPT) shows
`dist/mcp-app.html` in the chat: three colorful drawings with a button each. A click calls `shape-chosen`
(a tool only the app can call), puts the choice in the AI's context, and posts "I choose the <shape>." in the chat.
A host without MCP Apps shows the tool's text fallback (a numbered list).

Built from the official SDK's `examples/quickstart` (`@modelcontextprotocol/ext-apps` 2.x).

    npm install
    npm run build                 # dist/mcp-app.html (one self-contained file)
    npx tsx main.ts --stdio       # the server over stdio (VS Code starts it from .vscode/mcp.json)
    npx tsx main.ts               # or over HTTP: http://localhost:3001/mcp

VS Code: open this folder, start `shapes-demo` in `.vscode/mcp.json`, then in Copilot Chat (Agent mode) ask
"Ask me to choose a shape". `preview.png` shows the page.

## Windows setup in this extracted folder

The project has a portable Node.js runtime under `.runtime\node`. VS Code is configured to use it for both
the MCP server and integrated terminals. Open this folder directly in VS Code, then run:

    npm install
    npm run build

To start the HTTP server, use:

    npm run start
