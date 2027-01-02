// Server-only. The two local namespaces are independent TEST slots.
const endpoint =
  "https://hqatlurvlmxczewbptcb.supabase.co/functions/v1/hc-sala-e30-test/api/v1";
const apiRevision = "v1-e30.1";
const profiles = {
  aster: {
    tenantId: "10000000-0000-4000-8000-000000000001",
    clientId: "30000000-0000-4000-8000-000000000001",
    propertyId: "20000000-0000-4000-8000-000000000001",
    credentialRef: "HC_E30_ASTER_READ",
    rooms: { "QA-DLX": "DLX", "QA-STD": "STD" },
    rates: { "QA-BAR": "BAR", "QA-BF": "BF" },
  },
  birch: {
    tenantId: "10000000-0000-4000-8000-000000000002",
    clientId: "30000000-0000-4000-8000-000000000002",
    propertyId: "20000000-0000-4000-8000-000000000002",
    credentialRef: "HC_E30_BIRCH_READ",
    rooms: { "QA-DLX": "DLX", "QA-STD": "STD" },
    rates: { "QA-BAR": "BAR", "QA-BF": "BF" },
  },
};
const slots = Object.keys(profiles);
const dates = ["2027-01-02", "2027-01-03"];
function check(ok, code = "invalid-contract", status = 502) {
  if (!ok) throw Object.assign(new Error(code), { status });
}
const integer = (n) => Number.isSafeInteger(n) && n >= 0;
function matchIds(actual, expected) {
  check(
    actual.length === expected.length &&
      new Set(actual).size === actual.length &&
      expected.every((id) => actual.includes(id)),
    "mapping-invalid",
  );
}
async function decode(response) {
  check(
    response.status === 200 &&
      !response.redirected &&
      /^application\/json(?:;|$)/i.test(response.headers.get("content-type")),
    "gateway-unavailable",
  );
  check(
    response.headers.get("x-hotelcare-revision") === apiRevision,
    "revision-invalid",
  );
  const reader = response.body.getReader(),
    bytes = new Uint8Array(128000);
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      check(size + value.length <= bytes.length);
      bytes.set(value, size);
      size += value.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return JSON.parse(
    new TextDecoder("utf8", { fatal: true }).decode(bytes.subarray(0, size)),
  );
}
async function snapshot(profile, get, now) {
  let expiresAt = Infinity;
  function fresh(s) {
    const t = Date.parse(s);
    check(
      Number.isFinite(t) &&
        new Date(t).toISOString() === s &&
        t <= now() &&
        now() - t <= 300000,
      "stale",
    );
    expiresAt = Math.min(expiresAt, t + 300000);
  }
  const c = await get("catalog"),
    p = c.property;
  check(
    p.propertyId === profile.propertyId &&
      p.tenantId === profile.tenantId &&
      p.currency === profile.currency &&
      p.timezone === profile.timezone,
    "property-mismatch",
  );
  check(
    c.revision === 1 &&
      p.bookingMode === "OFF" &&
      c.capabilities.bookingEnabled === false &&
      c.capabilities.supportsHolds === false &&
      c.capabilities.paymentsEnabled === false,
  );
  fresh(c.asOf);
  fresh(p.serverTimeUtc);
  const rooms = Object.values(profile.rooms),
    plans = Object.values(profile.rates);
  matchIds(
    c.inventoryPools.map((x) => x.roomTypeId),
    rooms,
  );
  matchIds(
    c.ratePlans.map((x) => x.ratePlanId),
    plans,
  );
  const pools = new Map(),
    rows = [];
  for (const room of c.inventoryPools) {
    check(
      room.status === "ACTIVE" &&
        room.totalUnits === (room.roomTypeId === "DLX" ? 3 : 2) &&
        room.basePriceVnd === (room.roomTypeId === "DLX" ? 1000000 : 800000),
    );
  }
  for (const plan of c.ratePlans) {
    const ratePlanId = plan.ratePlanId;
    matchIds(plan.applicableRoomTypeIds, rooms);
    check(
      plan.status === "ACTIVE" &&
        plan.billingBasis === "Nightly" &&
        plan.nightlySupplementVnd === (ratePlanId === "BF" ? 120000 : 0),
    );
    let cursor = "0";
    for (const [i, date] of dates.entries()) {
      const from = dates[0],
        to = "2027-01-04";
      const b = await get("availability", {
        from,
        to,
        limit: "1",
        cursor,
        ratePlanId,
      });
      check(
        b.tenantId === profile.tenantId &&
          b.propertyId === profile.propertyId &&
          b.timezone === profile.timezone,
        "property-mismatch",
      );
      check(
        b.revision === c.revision &&
          b.interval.from === from &&
          b.interval.to === to &&
          b.interval.semantics === "[from,to)",
      );
      fresh(b.asOf);
      const more = i + 1 < dates.length;
      check(
        b.pagination.limit === 1 &&
          b.pagination.hasMore === more &&
          b.pagination.nextCursor === (more ? String(i + 1) : null),
        "page-invalid",
      );
      cursor = b.pagination.nextCursor;
      matchIds(
        b.items.map((x) => x.roomTypeId),
        rooms,
      );
      for (const x of b.items) {
        fresh(x.asOf);
        const {
          roomTypeId,
          availableUnits,
          availabilityStatus,
          baseAmountVnd,
          feeAmountVnd,
          taxAmountVnd,
          totalAmountVnd,
        } = x;
        const room = c.inventoryPools.find((r) => r.roomTypeId === roomTypeId);
        check(
          x.date === date &&
            x.ratePlanId === ratePlanId &&
            x.revision === c.revision &&
            x.currency === profile.currency &&
            x.taxIncluded === true &&
            x.pricingBasis === "PER_NIGHT",
        );
        check(
          [
            baseAmountVnd,
            feeAmountVnd,
            taxAmountVnd,
            totalAmountVnd,
            availableUnits,
          ].every(integer) && availableUnits <= room.totalUnits,
        );
        check(
          baseAmountVnd === room.basePriceVnd &&
            feeAmountVnd ===
              plan.nightlySupplementVnd + (i === 0 ? 50000 : 0) &&
            taxAmountVnd === (baseAmountVnd + feeAmountVnd) / 10 &&
            totalAmountVnd === baseAmountVnd + feeAmountVnd + taxAmountVnd,
        );
        const stop = i === 1 && ratePlanId === "BF";
        check(
          x.restrictions.stopSell === stop &&
            availabilityStatus ===
              (stop ? "STOP_SELL" : availableUnits ? "OPEN" : "SOLD_OUT"),
        );
        const pool = date + "/" + roomTypeId;
        check(!pools.has(pool) || pools.get(pool) === availableUnits);
        pools.set(pool, availableUnits);
        rows.push({
          date,
          roomTypeId,
          ratePlanId,
          availabilityStatus,
          availableUnits,
          baseAmountVnd,
          feeAmountVnd,
          taxAmountVnd,
          totalAmountVnd,
        });
      }
    }
  }
  check(now() <= expiresAt, "stale");
  return { apiRevision, revision: c.revision, expiresAt, rows, rooms, plans };
}

const blank = () => ({
  revision: 0,
  provider: "manual",
  state: "OFF",
  killSwitch: true,
  bookingEnabled: false,
  journal: [],
  lastSync: null,
  catalog: null,
  retryAt: 0,
});
const safeCodes = [
  "auth-rejected",
  "gateway-unavailable",
  "invalid-contract",
  "property-mismatch",
  "page-invalid",
  "mapping-invalid",
  "stale",
  "revision-invalid",
  "rate-limited",
  "deployment-unverified",
];
export function createE30({
  mode,
  store,
  resolveSecret,
  verifiedDeployment,
  fixtureFetch,
  now = Date.now,
}) {
  check(
    (mode === "STAGING" && !fixtureFetch) ||
      (mode === "MOCK" && typeof fixtureFetch === "function"),
    "mode-locked",
    403,
  );
  const transport = mode === "MOCK" ? fixtureFetch : fetch;
  function config(id) {
    const { credentialRef, ...publicFields } = profiles[id];
    return structuredClone({
      ...publicFields,
      endpoint,
      scopes: ["catalog.read", "availability.read"],
      currency: "VND",
      timezone: "Asia/Ho_Chi_Minh",
      mode,
      apiRevision,
    });
  }
  async function execute(op, input, actor) {
    check(
      Array.isArray(actor?.capabilities) &&
        actor.capabilities.includes("pms:owner") &&
        Array.isArray(actor.propertyIds),
      "forbidden",
      403,
    );
    const permitted = slots.filter((p) => actor.propertyIds.includes(p));
    if (op === "config")
      return {
        properties: permitted,
        settingsByProperty: Object.fromEntries(
          permitted.map((p) => [p, config(p)]),
        ),
      };
    const id = input.propertyId;
    check(permitted.includes(id), "forbidden", 403);
    const key = "e30:" + mode + ":" + id;
    const read = () => store.read(key, blank);
    const update = (revision, fn) =>
      store.update(key, blank, (r) => {
        check(r.revision === revision, "version-conflict", 409);
        r.revision++;
        r.catalog = null;
        r.state = "OFF";
        fn(r);
        return r;
      });
    const log = (r, code) => {
      r.journal = [
        { at: new Date(now()).toISOString(), event: op, code },
        ...r.journal,
      ].slice(0, 50);
    };
    if (op === "read") {
      const r = await read();
      if (r.catalog && now() > r.catalog.expiresAt) {
        r.state = "STALE";
        r.catalog = null;
      }
      return r;
    }
    if (op === "save" || op === "stop")
      return update(input.revision, (r) => {
        if (op === "save")
          check(
            input.settings &&
              Object.keys(input.settings).length === 1 &&
              ["manual", "hotelcare"].includes(input.settings.provider),
            "invalid-config",
            400,
          );
        r.provider = op === "save" ? input.settings.provider : "manual";
        log(r, op === "stop" ? "stopped" : "saved");
      });
    check(["test", "import"].includes(op), "not-found", 404);
    const reserved = await update(input.revision, (r) => {
      check(r.provider === "hotelcare", "invalid-config", 400);
      check(now() >= r.retryAt, "rate-limited", 429);
      r.state = "CHECKING";
    });
    const profile = config(id);
    let retryAt = 0;
    async function get(resource, query = {}) {
      const scope = resource + ".read";
      check(profile.scopes.includes(scope));
      const url = new URL(
        endpoint + "/properties/" + profile.propertyId + "/" + resource,
      );
      url.search = new URLSearchParams(query);
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt)
          await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
        check((await read()).revision === reserved.revision);
        const token = await resolveSecret({
          ...profile,
          slot: id,
          credentialRef: profiles[id].credentialRef,
          scope,
        });
        check(
          typeof token === "string" && /^[a-f0-9]{64}$/.test(token),
          "auth-rejected",
        );
        check((await read()).revision === reserved.revision);
        let res;
        try {
          res = await transport(url, {
            method: "GET",
            redirect: "error",
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
            headers: {
              Authorization: "Bearer " + token,
              "X-Tenant-Id": profile.tenantId,
              "X-Client-Id": profile.clientId,
              Accept: "application/json",
            },
          });
        } catch (e) {
          if (
            attempt < 2 &&
            ["ECONNRESET", "ETIMEDOUT", "ENETUNREACH", "ECONNREFUSED"].includes(
              e?.cause?.code,
            )
          )
            continue;
          throw new Error("gateway-unavailable");
        }
        if (res.status === 200) return decode(res);
        await res.body?.cancel();
        if ([502, 503, 504].includes(res.status) && attempt < 2) continue;
        if (res.status === 429) {
          const delay = Number(res.headers.get("retry-after"));
          retryAt = now() + 1000 * (integer(delay) && delay ? delay : 60);
          throw new Error("rate-limited");
        }
        check(
          false,
          [401, 403].includes(res.status)
            ? "auth-rejected"
            : "gateway-unavailable",
        );
      }
    }
    let result,
      code = "ok";
    try {
      if (mode === "STAGING")
        check(
          verifiedDeployment?.endpoint === endpoint &&
            verifiedDeployment?.revision === apiRevision &&
            verifiedDeployment?.httpsVerified === true,
          "deployment-unverified",
        );
      result = await snapshot(profile, get, now);
    } catch (e) {
      code = safeCodes.includes(e?.message) ? e.message : "gateway-unavailable";
    }
    return update(reserved.revision, (r) => {
      r.retryAt = retryAt;
      if (result) {
        r.state = mode === "MOCK" ? "MOCK_CHECKED" : "HTTPS_CHECKED";
        r.lastSync = new Date(now()).toISOString();
        r.catalog = { ...result, imported: op === "import" };
      } else r.state = code === "stale" ? "STALE" : "ERROR";
      log(r, code);
    });
  }
  return { execute };
}

// Inject only a separate QA Durable Object storage binding.
export function qaStore(storage) {
  return {
    async read(key, init) {
      return (await storage.get(key)) ?? init();
    },
    update(key, init, change) {
      return storage.transaction(async (tx) => {
        const next = change((await tx.get(key)) ?? init());
        await tx.put(key, next);
        return next;
      });
    },
  };
}
