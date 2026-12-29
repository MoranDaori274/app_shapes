const esbuild = require("esbuild");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const extensionDir = path.resolve(__dirname, "..");
const distDir = path.join(extensionDir, "dist");
const watch = process.argv.includes("--watch");

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

async function build() {
  await esbuild.build({
    entryPoints: [path.join(extensionDir, "src", "extension.ts")],
    outfile: path.join(distDir, "extension.js"),
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    external: ["vscode"],
    sourcemap: "inline",
  });

  await esbuild.build({
    entryPoints: [path.join(root, "main.ts")],
    outfile: path.join(distDir, "server.cjs"),
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    sourcemap: "inline",
  });

  fs.copyFileSync(
    path.join(root, "dist", "mcp-app.html"),
    path.join(distDir, "mcp-app.html"),
  );

  console.log("Built app_shapes VS Code extension.");
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
