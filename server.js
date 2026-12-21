import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { Ledger } from "./ledger.js";

const PORT = process.env.PORT || 4100;
const ledger = new Ledger();

// Example numbers only.
ledger.receive("North", 80);
ledger.receive("Central", 60);
ledger.receive("South", 45);
ledger.sell("North", 7);

const screens = new Set();
const broadcast = () => {
  const data = `data: ${JSON.stringify(ledger.snapshot())}\n\n`;
  for (const res of screens) res.write(data);
};

const actions = {
  receive: ({ to, qty }) => ledger.receive(to, qty),
  sell: ({ from, qty }) => ledger.sell(from, qty),
  transfer: ({ from, to, qty }) => ledger.transfer(from, to, qty),
};
const files = { "/": ["index.html", "text/html"], "/app.js": ["app.js", "text/javascript"], "/style.css": ["style.css", "text/css"] };

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");

  // Every open screen listens here (Server-Sent Events).
  if (pathname === "/events") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
    res.write(`data: ${JSON.stringify(ledger.snapshot())}\n\n`);
    screens.add(res);
    req.on("close", () => screens.delete(res));
    return;
  }

  if (req.method === "POST" && pathname === "/movements") {
    try {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 10_000) throw new Error("Request is too large.");
      }
      const input = JSON.parse(body);
      if (!Object.hasOwn(actions, input.action)) throw new Error("Unknown action.");
      actions[input.action](input);
      broadcast(); // one write, every screen updates
      return send(res, 201, { ok: true });
    } catch (error) {
      return send(res, 409, { ok: false, message: error.message });
    }
  }

  const file = files[pathname];
  if (!file) return send(res, 404, { message: "Not found" });
  res.writeHead(200, { "Content-Type": `${file[1]}; charset=utf-8` });
  res.end(await readFile(new URL(`./public/${file[0]}`, import.meta.url)));
}).listen(PORT, "127.0.0.1", () => console.log(`Inventory demo: http://localhost:${PORT}`));

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}
