import test from "node:test";
import assert from "node:assert/strict";
import { qaActor, qaStub } from "./e30-qa.mjs";

test("QA namespace only, no production binding even as fallback", () => {
  const env = {
    SALA_REALM: "E30_TEST",
    SALA_E30_QA_STATE: { getByName: (id) => id },
  };
  assert.equal(qaStub(env), "sala-e30-test-v1");
  assert.throws(() => qaStub({ ...env, PMS_STATE: {} }));
  assert.throws(() => qaStub({ ...env, SALA_REALM: "LIVE" }));
  assert.throws(() => qaStub({}));
});

const projectId = "sala-e30-test";
const claims = {
  uid: "fixture",
  sub: "fixture",
  aud: projectId,
  exp: 123,
  iss: "https://securetoken.google.com/" + projectId,
  salaE30Admin: true,
};
const request = new Request("https://qa.invalid", {
  headers: { Authorization: "Bearer fixture" },
});
const config = {
  projectId,
  now: () => 1000,
  grants: async () => ["aster"],
  testAuth: {
    app: { options: { projectId } },
    verifyIdToken: async (_, revoke) => (revoke ? claims : null),
  },
};

test("requires a separate Firebase project and checks server membership", async () => {
  assert.throws(() => qaActor({ ...config, projectId: "sala-live" }));
  assert.throws(() => qaActor({ ...config, projectId: "sala-other-test" }));
  const actor = await qaActor(config)(request);
  assert.deepEqual(actor.propertyIds, ["aster"]);
  for (const ids of [[], ["aster", "03"], ["birch", "10"]])
    assert.equal(
      await qaActor({ ...config, grants: async () => ids })(request),
      null,
    );
});

test("revoked, expired, wrong issuer, audience, identity or admin claim denied", async () => {
  for (const delta of [
    null,
    { exp: 1 },
    { iss: "other" },
    { aud: "other" },
    { sub: "other" },
    { salaE30Admin: false },
  ]) {
    const testAuth = {
      ...config.testAuth,
      verifyIdToken: async () => {
        if (!delta) throw Error("revoked");
        return { ...claims, ...delta };
      },
    };
    assert.equal(await qaActor({ ...config, testAuth })(request), null);
  }
});

test("isolated binding fragment has no routes or existing namespace", async () => {
  const { default: fragment } = await import("./e30-qa.bindings.json", {
    with: { type: "json" },
  });
  assert.deepEqual(fragment.durable_objects.bindings, [
    { name: "SALA_E30_QA_STATE", class_name: "SalaE30QAState" },
  ]);
  assert.deepEqual(fragment.migrations[0].new_sqlite_classes, [
    "SalaE30QAState",
  ]);
  assert.equal(fragment.vars.SALA_REALM, "E30_TEST");
  assert.ok(
    !fragment.routes && !fragment.workers_dev && !fragment.preview_urls,
  );
});
