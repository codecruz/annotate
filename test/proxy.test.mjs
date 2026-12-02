import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

// fileURLToPath, not URL.pathname: on Windows the latter is "/D:/…".
const SERVER = fileURLToPath(new URL("../skills/annotate/server.mjs", import.meta.url));
const WAIT = fileURLToPath(new URL("../skills/annotate/wait.mjs", import.meta.url));

const PORT = 4471;
const base = `http://localhost:${PORT}`;
let upstream, proxy, out;

before(async () => {
  upstream = createServer((req, res) => {
    if (req.url === "/data.json") return res.writeHead(200, { "content-type": "application/json" }).end('{"ok":true}');
    res.writeHead(200, { "content-type": "text/html" }).end("<html><body><h1>Hi</h1></body></html>");
  });
  await new Promise((done) => upstream.listen(0, "127.0.0.1", done));
  out = join(await mkdtemp(join(tmpdir(), "annotate-")), "notes.json");
  proxy = spawn("node", [
    SERVER,
    "--proxy", `http://localhost:${upstream.address().port}`, "--port", String(PORT), "--out", out,
  ]);
  // Fail instead of hanging if the proxy never starts.
  await new Promise((done, fail) => {
    proxy.stdout.once("data", done);
    proxy.once("exit", (code) => fail(new Error(`proxy exited with ${code}`)));
  });
});

after(() => {
  proxy.kill();
  upstream.close();
});

test("injects the overlay into HTML and leaves other responses alone", async () => {
  assert.match(await (await fetch(`${base}/`)).text(), /<script src="\/__annotate\/client\.js" data-agent="Claude" defer><\/script><\/body>/);
  assert.equal(await (await fetch(`${base}/data.json`)).text(), '{"ok":true}');
  const script = await fetch(`${base}/__annotate/client.js`);
  assert.equal(script.status, 200);
  // The colour maths comes first, so the overlay finds it when it runs.
  const code = await script.text();
  assert.ok(code.indexOf("__annotateColor =") < code.indexOf("window.__annotate = true"));
});

test("identifies Codex in the injected overlay when requested", async () => {
  const codexPort = PORT + 1;
  const codexProxy = spawn("node", [
    SERVER, "--proxy", `http://localhost:${upstream.address().port}`,
    "--port", String(codexPort), "--out", out, "--agent", "codex",
  ]);
  try {
    await new Promise((done, fail) => {
      codexProxy.stdout.once("data", done);
      codexProxy.once("exit", (code) => fail(new Error(`proxy exited with ${code}`)));
    });
    const html = await (await fetch(`http://localhost:${codexPort}/`)).text();
    assert.match(html, /data-agent="Codex"/);
  } finally {
    codexProxy.kill();
  }
});

test("stores the notes it is sent and serves them back", async () => {
  const notes = [{ id: "a", path: "/", selector: "body > h1", note: "bigger" }];
  await fetch(`${base}/__annotate/notes`, { method: "POST", headers: { origin: base }, body: JSON.stringify(notes) });
  assert.deepEqual(await (await fetch(`${base}/__annotate/notes`)).json(), notes);
  assert.deepEqual(JSON.parse(await readFile(out, "utf8")).notes, notes);
});

test("refuses notes from another site and requests for another host", async () => {
  const before = await readFile(out, "utf8");
  for (const headers of [{}, { origin: "https://evil.example" }]) {
    const res = await fetch(`${base}/__annotate/notes`, { method: "POST", headers, body: '[{"note":"injected"}]' });
    assert.equal(res.status, 403);
  }
  assert.equal(await readFile(out, "utf8"), before);

  const { request } = await import("node:http");
  const status = await new Promise((done) =>
    request({ port: PORT, host: "127.0.0.1", path: "/", agent: false, headers: { host: "evil.example" } }, (res) => {
      res.resume();
      res.once("end", () => done(res.statusCode));
    })
      .once("error", () => done(0))
      .end(),
  );
  assert.equal(status, 403);
});

test("refuses to proxy anything that is not localhost", async () => {
  const child = spawn("node", [SERVER, "--proxy", "https://example.com"]);
  assert.equal(await new Promise((done) => child.once("exit", done)), 1);
});

test("the send button wakes whoever waits, now or later", async () => {
  const send = async (headers = { origin: base }) => fetch(`${base}/__annotate/send`, { method: "POST", headers });
  const wait = (port) =>
    new Promise((done) => {
      const child = spawn("node", [WAIT, String(port)]);
      let text = "";
      child.stdout.on("data", (chunk) => (text += chunk));
      child.once("exit", (code) => done({ code, text }));
    });

  // Pressed with nobody waiting: kept for the next wait.
  assert.deepEqual(await (await send()).json(), { listening: false });
  assert.deepEqual(await wait(PORT), { code: 0, text: "apply\n" });

  // Pressed while waiting: the wait ends then, not before.
  let ended = false;
  const waiting = wait(PORT).then((result) => ((ended = true), result));
  await new Promise((done) => setTimeout(done, 500));
  assert.equal(ended, false);
  assert.deepEqual(await (await send()).json(), { listening: true });
  assert.deepEqual(await waiting, { code: 0, text: "apply\n" });

  assert.equal((await send({ origin: "https://evil.example" })).status, 403);
  // No session on that port: fails instead of waiting for ever.
  assert.equal((await wait(PORT + 1)).code, 1);
});
