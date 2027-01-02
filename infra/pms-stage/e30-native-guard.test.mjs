import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { nativeReadGuard } from "./e30-native-guard.mjs";

const expectedEndpoint = "https://example.invalid/api/v1";
const expectedRevision = "example-revision";
const verifiedDeployment = { endpoint: expectedEndpoint, revision: expectedRevision, source: "synthetic-pms", httpsVerified: true };
const input = { mode: "STAGING", expectedEndpoint, expectedRevision, verifiedDeployment };
const createGuard = overrides => nativeReadGuard({ ...input, ...overrides });
const headers = { "content-type": "application/json; charset=utf-8", "x-hotelcare-revision": expectedRevision, "x-hotelcare-source": "synthetic-pms" };
const goodResponse = () => new Response("{}", { status: 200, headers });
const expectCode = (fn, code) => assert.throws(fn, error => error.message === code);

test("requires verified isolated STAGING configuration, never LIVE or MOCK", () => {
  for (const mode of ["LIVE", "MOCK", undefined]) expectCode(() => createGuard({ mode }), "deployment-unverified");
  for (const change of [{ httpsVerified: false }, { endpoint: "https://different.invalid/api/v1" }, { revision: "different" }]) {
    expectCode(() => createGuard({ verifiedDeployment: { ...verifiedDeployment, ...change } }), "deployment-unverified");
  }
  expectCode(() => createGuard({ verifiedDeployment: { ...verifiedDeployment, source: "fixture" } }), "source-invalid");
});

test("accepts only a pinned HTTPS URL without credentials, query or fragment", () => {
  const withCredentials = new URL(expectedEndpoint);
  withCredentials.username = "placeholder"; withCredentials.password = "placeholder";
  for (const endpoint of ["http://example.invalid/api/v1", withCredentials.href, "https://example.invalid/api/v1?x=1", "https://example.invalid/api/v1#foo"]) {
    expectCode(() => createGuard({ expectedEndpoint: endpoint, verifiedDeployment: { ...verifiedDeployment, endpoint } }), "deployment-unverified");
  }
});

test("valid native source and revision headers pass", () => createGuard().headers(goodResponse()));

test("errors and redirects are never accepted as native data", () => {
  const g = createGuard();
  for (const status of [301, 401, 403, 503]) expectCode(() => g.headers(new Response("{}", { status, headers })), "gateway-unavailable");
  expectCode(() => g.headers({ status: 200, redirected: true, headers: new Headers(headers) }), "gateway-unavailable");
});

test("a fallback fixture or different contract revision fails closed", () => {
  for (const [key, code] of [["x-hotelcare-source", "source-invalid"], ["x-hotelcare-revision", "revision-invalid"]]) {
    const missing = new Headers(headers); missing.delete(key);
    expectCode(() => createGuard().headers(new Response("{}", { headers: missing })), code);
    expectCode(() => createGuard().headers(new Response("{}", { headers: { ...headers, [key]: "unknown" } })), code);
  }
});

test("request correlation rejects missing, malformed and duplicated IDs per read", () => {
  const id = randomUUID();
  const g = createGuard();
  g.correlate(id);
  for (const value of [id, null, "bad-request-id"]) expectCode(() => g.correlate(value), "invalid-contract");
  createGuard().correlate(id); // independent request window
});

test("native and legacy state key spaces cannot collide or be traversal input", () => {
  const g = createGuard();
  assert.equal(g.storageKey("example-one"), "e30:STAGING:synthetic-pms:example-one");
  assert.notEqual(g.storageKey("example-one"), "e30:STAGING:example-one");
  assert.notEqual(g.storageKey("example-one"), g.storageKey("example-two"));
  for (const slot of ["../example", "example:two", "", null]) expectCode(() => g.storageKey(slot), "mapping-invalid");
});
