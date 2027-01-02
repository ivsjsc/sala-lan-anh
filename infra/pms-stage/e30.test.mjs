import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createE30 } from "./e30.mjs";
import { memoryStore } from "./core.mjs";
import { stageHandler } from "./routes.mjs";
import { stagingHandler } from "./e30-stage.mjs";

const file =
  process.env.HOTELCARE_E30_ROOT +
  "/supabase/functions/hc-sala-e30-test/handler.ts";
const hash = (data) => createHash("sha256").update(data).digest("hex");
assert.equal(
  hash(readFileSync(file)),
  "3de83eac68e6f8d83e5d395ea6ad2394df3dc7640fdc01d0b640fa3c2e798f85",
);
const { gateway, fixtures, project, prefix } = await import(file);
const actor = { capabilities: ["pms:owner"], propertyIds: ["aster", "birch"] };
const origin = "https://qa.invalid";
function setup() {
  const t = Date.now(),
    keys = {},
    vault = {},
    calls = [];
  for (const f of fixtures) {
    const key = (keys[f.credentialRef] = randomBytes(32).toString("hex"));
    vault["HC_E30_" + f.name + "_VERIFIER"] = [
      t - 1000,
      t + 600000,
      hash(key),
    ].join(":");
  }
  const ctx = { keys, vault, calls, time: t };
  const handler = gateway(
    (name) => vault[name],
    () => {},
    () => t,
  );
  const service = createE30({
    mode: "MOCK",
    store: memoryStore(),
    now: () => ctx.time,
    resolveSecret: ({ credentialRef }) => keys[credentialRef],
    fixtureFetch: async (u, opt) => {
      assert.equal(opt.redirect, "error");
      assert.equal(opt.method, "GET");
      assert.ok(u.href.startsWith(project + prefix + "/properties/"));
      calls.push(u);
      const res = await handler(new Request(u, opt));
      if (!res.ok || !ctx.mutate) return res;
      const data = await res.json();
      const replacement = await ctx.mutate(data, res.headers, calls.length);
      return replacement || Response.json(data, { headers: res.headers });
    },
  });
  ctx.service = service;
  ctx.run = (op, revision = 0, id = "aster") =>
    service.execute(
      op,
      { propertyId: id, revision, settings: { provider: "hotelcare" } },
      actor,
    );
  return ctx;
}
test("LIVE and fixture substitution denied, unverified HTTPS blocked before secret access", async () => {
  for (const mode of ["LIVE", "STAGING"])
    assert.throws(() => createE30({ mode, fixtureFetch: () => {} }));
  assert.throws(() =>
    stagingHandler({ origin: "https://admin.salalananh.com" }),
  );
  let touched = false;
  const s = createE30({
    mode: "STAGING",
    store: memoryStore(),
    resolveSecret: () => {
      touched = true;
    },
  });
  const input = {
    propertyId: "aster",
    revision: 0,
    settings: { provider: "hotelcare" },
  };
  await s.execute("save", input, actor);
  const r = await s.execute("test", { ...input, revision: 1 }, actor);
  assert.equal(r.journal[0].code, "deployment-unverified");
  assert.equal(touched, false);
});
test("property RBAC, settings allowlist and immutable identities", async () => {
  const { service } = setup();
  const limited = { ...actor, propertyIds: ["aster"] };
  const cfg = await service.execute("config", {}, limited);
  assert.deepEqual(cfg.properties, ["aster"]);
  assert.ok(!JSON.stringify(cfg).includes("credentialRef"));
  await assert.rejects(
    service.execute("read", { propertyId: "birch" }, limited),
    /forbidden/,
  );
  await assert.rejects(
    service.execute(
      "read",
      { propertyId: "aster" },
      { ...actor, capabilities: [] },
    ),
    /forbidden/,
  );
  await assert.rejects(
    service.execute(
      "save",
      {
        propertyId: "aster",
        revision: 0,
        settings: { provider: "hotelcare", endpoint: "https://evil.invalid" },
      },
      actor,
    ),
    /invalid-config/,
  );
});
test("two isolated slots, paged rows, positive STOP_SELL, stale and disconnect", async () => {
  const c = setup();
  for (const id of actor.propertyIds) {
    assert.equal((await c.run("save", 0, id)).state, "OFF");
    const r = await c.run("import", 1, id);
    assert.equal(r.state, "MOCK_CHECKED", JSON.stringify(r.journal));
    assert.equal(r.catalog.rows.length, 8);
    const stop = r.catalog.rows.filter(
      (x) => x.availabilityStatus === "STOP_SELL",
    );
    assert.deepEqual(
      stop.map((x) => [x.availableUnits, x.totalAmountVnd]),
      [
        [3, 1232000],
        [2, 1012000],
      ],
    );
    assert.ok(r.killSwitch && !r.bookingEnabled);
  }
  assert.equal(c.calls.length, 10);
  assert.equal((await c.run("stop", 3)).catalog, null);
  assert.ok((await c.run("read", 0, "birch")).catalog);
  c.time += 300001;
  const stale = await c.run("read", 0, "birch");
  assert.equal(stale.state, "STALE");
  assert.equal(stale.catalog, null);
});
for (const problem of ["wrong", "expired", "revoked", "cross-key"])
  test(problem, async () => {
    const c = setup();
    const name = "HC_E30_ASTER_VERIFIER";
    if (problem === "wrong") c.keys.HC_E30_ASTER_READ = "0".repeat(64);
    if (problem === "expired")
      c.vault[name] = [
        c.time - 1000,
        c.time - 1,
        hash(c.keys.HC_E30_ASTER_READ),
      ].join(":");
    if (problem === "revoked") c.vault[name] = "revoked";
    if (problem === "cross-key")
      c.keys.HC_E30_ASTER_READ = c.keys.HC_E30_BIRCH_READ;
    await c.run("save");
    assert.equal((await c.run("test", 1)).journal[0].code, "auth-rejected");
    await c.run("save", 0, "birch");
    assert.equal((await c.run("test", 1, "birch")).state, "MOCK_CHECKED");
  });
for (const [name, mutate] of Object.entries({
  missing: (b) => {
    b.items.pop();
  },
  duplicate: (b) => {
    b.items[1] = b.items[0];
  },
  cursor: (b) => {
    b.pagination.nextCursor = "0";
  },
  truncated: (b) => {
    b.pagination.hasMore = false;
  },
  tenant: (b) => {
    b.tenantId = fixtures[1].tenantId;
  },
  property: (b) => {
    b.propertyId = fixtures[1].propertyId;
  },
  total: (b) => {
    b.items[0].totalAmountVnd++;
  },
  tax: (b) => {
    b.items[0].taxAmountVnd++;
  },
  future: (b) => {
    b.asOf = new Date(Date.now() + 60000).toISOString();
  },
  old: (b) => {
    b.items[0].asOf = new Date(0).toISOString();
  },
  revision: (b) => {
    b.revision++;
  },
  header: (b, h) => {
    h.delete("x-hotelcare-revision");
  },
  pool: (b, h, n) => {
    if (n === 4) b.items[0].availableUnits++;
  },
  redirect: () => Response.redirect("https://invalid.example"),
  outage: () => {
    throw new Error("hidden-secret", { cause: { code: "ECONNRESET" } });
  },
  tls: () => {
    throw new Error("hidden-secret", { cause: { code: "CERT_HAS_EXPIRED" } });
  },
  stop: (b, h, n) => {
    if (n === 5) b.items[0].restrictions.stopSell = false;
  },
}))
  test(name, async () => {
    const c = setup();
    await c.run("save");
    assert.ok((await c.run("import", 1)).catalog);
    c.mutate = (b, h, n) => (b.items ? mutate(b, h, n - 5) : undefined);
    const r = await c.run("test", 3);
    assert.ok(
      r.killSwitch &&
        !r.catalog &&
        !r.bookingEnabled &&
        ["STALE", "ERROR"].includes(r.state),
      name,
    );
    assert.ok(!JSON.stringify(r).includes("hidden-secret"));
    if (name === "outage") assert.equal(c.calls.length, 9);
    if (name === "tls") assert.equal(c.calls.length, 7);
  });
test("stop invalidates pending snapshot", async () => {
  const c = setup();
  await c.run("save");
  c.mutate = async () => {
    await c.run("stop", 2);
  };
  await assert.rejects(c.run("test", 1), /version-conflict/);
  assert.equal((await c.run("read")).state, "OFF");
  assert.equal(c.calls.length, 1);
});
test("catalog mapping, transient recovery and rate limiting", async () => {
  for (const change of [
    (b) => {
      b.ratePlans.pop();
    },
    (b) => {
      b.inventoryPools[1] = b.inventoryPools[0];
    },
  ]) {
    const c = setup();
    await c.run("save");
    c.mutate = change;
    assert.equal((await c.run("import", 1)).journal[0].code, "mapping-invalid");
  }
  const c = setup();
  await c.run("save");
  c.mutate = (b, h, n) =>
    n === 1 ? new Response(null, { status: 503 }) : undefined;
  assert.ok((await c.run("test", 1)).catalog);
  c.mutate = () =>
    new Response(null, { status: 429, headers: { "retry-after": "60" } });
  assert.equal((await c.run("test", 3)).journal[0].code, "rate-limited");
  await assert.rejects(c.run("test", 5), /rate-limited/);
});
test("Chromium → guarded Admin route → pinned local handler", async () => {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const c = setup(),
      seen = [];
    const handle = stageHandler({
      service: c.service,
      origin,
      verifiedActor: async () => actor,
    });
    const page = await browser.newPage();
    page.setDefaultTimeout(4000);
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === "/sala/pms")
        return route.fulfill({
          contentType: "text/html",
          body: '<meta charset="utf-8"><main></main>',
        });
      if (url.pathname === "/editor.mjs")
        return route.fulfill({
          contentType: "text/javascript",
          body: readFileSync(
            new URL("./e30-editor.mjs", import.meta.url),
            "utf8",
          ),
        });
      const response = await handle(
        new Request(req.url(), {
          method: req.method(),
          headers: req.headers(),
          body: req.postData(),
        }),
      );
      const body = await response.text();
      seen.push(req.url(), req.postData(), body);
      await route.fulfill({
        status: response.status,
        contentType: "application/json",
        body,
      });
    });
    await page.goto(origin + "/sala/pms");
    await page.evaluate(async () => {
      const { createPmsEditor } = await import("/editor.mjs");
      async function api(path, opt = {}) {
        const res = await fetch(path, {
          method: opt.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(opt.body),
        });
        if (!res.ok) throw Error();
        return res.json();
      }
      await createPmsEditor({ api, capability: () => true }).mount(
        document.querySelector("main"),
      );
    });
    for (const [id, width] of [
      ["aster", 375],
      ["birch", 1440],
    ]) {
      await page.setViewportSize({ width, height: 800 });
      await page.locator("select").first().selectOption(id);
      await page
        .getByText(fixtures.find((f) => f.name === id.toUpperCase()).propertyId)
        .waitFor();
      await page.locator("select").last().selectOption("hotelcare");
      await page.getByText("Lưu", { exact: true }).click();
      await page.getByText("saved", { exact: false }).waitFor();
      assert.match(await page.locator("h3").innerText(), /OFF/);
      await page.getByText("Kiểm tra fixture").click();
      await page.getByText("MOCK_CHECKED", { exact: false }).waitFor();
      await page.getByText("Nhập catalog và đối chiếu").click();
      await page.getByText("Đã nhập", { exact: false }).waitFor();
      const rows = await page.locator("tr").allInnerTexts();
      assert.equal(rows.length, 9);
      assert.ok(rows.some((r) => /DLX\s+BF\s+3\s+STOP_SELL.*1232000/.test(r)));
      await page.getByText("Ngắt kết nối").click();
      await page.getByText("stopped", { exact: false }).waitFor();
      assert.equal(await page.locator("tr").count(), 0);
    }
    seen.push(await page.evaluate(() => JSON.stringify(localStorage)));
    for (const value of [
      ...Object.values(c.keys),
      ...Object.keys(c.keys),
      "credentialRef",
    ])
      assert.ok(!seen.join("").includes(value));
  } finally {
    await browser.close();
  }
});

test("private staging route checks origin, blocks unverified deployment and persists OFF via transaction interface", async () => {
  const data = new Map();
  const storage = {
    get: async (k) => structuredClone(data.get(k)),
    put: async (k, v) => data.set(k, structuredClone(v)),
    transaction: (fn) => fn(storage),
  };
  const handle = stagingHandler({
    storage,
    origin,
    verifiedActor: async () => actor,
  });
  const call = (suffix, body, from = origin) =>
    handle(
      new Request(origin + "/api/admin/pms/properties/aster" + suffix, {
        method: body ? (suffix ? "POST" : "PUT") : "GET",
        headers: { origin: from, "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    );
  const save = { revision: 0, settings: { provider: "hotelcare" } };
  assert.equal((await call("", save, "https://other.invalid")).status, 403);
  assert.equal((await (await call("", save)).json()).state, "OFF");
  assert.equal(
    (await (await call("/test", { revision: 1 })).json()).journal[0].code,
    "deployment-unverified",
  );
  assert.equal(
    (await (await call("/stop", { revision: 3 })).json()).state,
    "OFF",
  );
  assert.equal((await (await call("")).json()).provider, "manual");
  assert.deepEqual([...data.keys()], ["e30:STAGING:aster"]);
});
