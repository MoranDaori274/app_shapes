import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/server";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const DIST_DIR = process.env.APP_SHAPES_RESOURCE_DIR
  ? path.resolve(process.env.APP_SHAPES_RESOURCE_DIR)
  : path.join(process.cwd(), "dist");

const SHAPES = {
  circle: "a round shape with no corners",
  triangle: "three sides and three corners",
  square: "four equal sides and four right angles",
} as const;

/** The shapes demo: one tool that asks the user to pick a shape, with an interactive UI. */
export function createServer(): McpServer {
  const server = new McpServer({ name: "Shapes demo (MCP App)", version: "1.0.0" });
  const resourceUri = "ui://choose-shape/mcp-app.html";

  // The tool the AI calls. Hosts with MCP Apps show the UI (resourceUri); others show the text below.
  registerAppTool(
    server,
    "choose-shape",
    {
      title: "Choose a shape",
      description:
        "Ask the user to choose a shape: circle, triangle or square. Shows a colorful drawing of each option.",
      inputSchema: z.object({}),
      _meta: { ui: { resourceUri } },
    },
    async () => ({
      content: [
        {
          type: "text",
          text:
            "Please choose a shape:\n" +
            Object.entries(SHAPES).map(([k, v], i) => `${i + 1}. ${k}: ${v}`).join("\n"),
        },
      ],
      structuredContent: { shapes: Object.keys(SHAPES) },
    }),
  );

  // Called only by the UI (visibility "app") when the user clicks a shape: records the choice.
  registerAppTool(
    server,
    "shape-chosen",
    {
      title: "Shape chosen",
      description: "Records the shape the user chose in the shapes UI.",
      inputSchema: z.object({ shape: z.enum(["circle", "triangle", "square"]) }),
      _meta: { ui: { resourceUri, visibility: ["app"] } },
    },
    async ({ shape }) => ({
      content: [{ type: "text", text: `The user chose the ${shape} (${SHAPES[shape]}).` }],
    }),
  );

  // The UI itself: one self-contained HTML file (built by vite into dist/).
  registerAppResource(server, resourceUri, resourceUri, { mimeType: RESOURCE_MIME_TYPE }, async () => {
    const html = await fs.readFile(path.join(DIST_DIR, "mcp-app.html"), "utf-8");
    return { contents: [{ uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html }] };
  });

  return server;
}
