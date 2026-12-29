import { App } from "@modelcontextprotocol/ext-apps";

const statusEl = document.getElementById("status")!;
const expandBtn = document.getElementById("expand") as HTMLButtonElement;
const cards = Array.from(document.querySelectorAll<HTMLElement>(".card"));

// The app tells the host it can be shown inline or fullscreen.
const app = new App(
  { name: "Shapes demo", version: "1.2.0" },
  { availableDisplayModes: ["inline", "fullscreen"] },
);
let connected = false;
let big = false;

app.ontoolresult = () => {
  statusEl.textContent = "";
};

// The host may change the mode itself (e.g. the user closes its fullscreen view).
app.onhostcontextchanged = (ctx) => {
  if (ctx.displayMode) setBig(ctx.displayMode === "fullscreen");
};

function setBig(on: boolean) {
  big = on;
  document.body.classList.toggle("big", on);
  expandBtn.textContent = on ? "⤡ Collapse" : "⤢ Expand";
}

/** One line in the status area: ok (green), bad (red) or wait (grey). */
function line(kind: "ok" | "bad" | "wait", text: string): HTMLDivElement {
  const div = document.createElement("div");
  div.className = kind;
  div.textContent = text;
  statusEl.appendChild(div);
  return div;
}

/** A host request with a time limit: a host that never answers must not freeze the card. */
function withTimeout<T>(p: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("no answer")), ms))]);
}

/** Runs one step and shows its outcome; the next step runs whatever happened. */
async function step(label: string, okText: string, run: () => Promise<unknown>) {
  const div = line("wait", `… ${label}`);
  try {
    const r = (await withTimeout(run())) as { isError?: boolean } | undefined;
    if (r && r.isError) throw new Error("the host declined");
    div.className = "ok";
    div.textContent = `✓ ${okText}`;
  } catch (e) {
    div.className = "bad";
    div.textContent = `✗ ${label}: ${(e as Error).message}`;
  }
}

// Expand: ask the host for its fullscreen view (over most of the window); a host that shows apps
// inline only gets the large layout in the frame it has.
expandBtn.addEventListener("click", async () => {
  const want = big ? "inline" : "fullscreen";
  const modes = connected ? (app.getHostContext()?.availableDisplayModes ?? []) : [];
  if (!modes.includes(want)) {
    setBig(!big);
    return;
  }
  try {
    const result = await withTimeout(app.requestDisplayMode({ mode: want }));
    setBig(result.mode === "fullscreen");
  } catch {
    setBig(!big);
  }
});

async function choose(shape: string) {
  cards.forEach((c) => c.classList.toggle("chosen", c.dataset.shape === shape));
  statusEl.textContent = "";
  line("ok", `You chose the ${shape}.`);
  if (!connected) {
    line("wait", "Preview only: no AI host is connected.");
    return;
  }
  const caps = app.getHostCapabilities() ?? {};
  // 1. The answer to the AI, first: the host posts it (VS Code puts it in the chat input: press Enter).
  if (caps.message) {
    await step("Sending your answer to the chat", "Your answer is in the chat (in VS Code: in the chat input, press Enter)", () =>
      app.sendMessage({ role: "user", content: [{ type: "text", text: `I choose the ${shape}.` }] }),
    );
  } else {
    line("bad", "This host does not take messages from apps: type your answer in the chat.");
  }
  // 2. The choice in the AI's context (VS Code shows it as an attachment).
  if (caps.updateModelContext) {
    await step("Adding the choice to the AI's context", "The AI's context has the choice", () =>
      app.updateModelContext({ content: [{ type: "text", text: `The user chose the ${shape} in the shapes UI.` }] }),
    );
  }
  // 3. The server records it (a tool only the app can call).
  if (caps.serverTools) {
    await step("Recording the choice on the server", "The server recorded it", () =>
      app.callServerTool({ name: "shape-chosen", arguments: { shape } }),
    );
  }
}

cards.forEach((card) => card.addEventListener("click", () => choose(card.dataset.shape!)));

app
  .connect()
  .then(() => {
    connected = true;
    const ctx = app.getHostContext();
    if (ctx?.displayMode) setBig(ctx.displayMode === "fullscreen");
  })
  .catch(() => {
    statusEl.textContent = "Preview: open from an AI host (VS Code Copilot, Claude, ChatGPT) to send your choice.";
  });
