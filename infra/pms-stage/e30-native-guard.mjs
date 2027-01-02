// Server-side reference guard for the isolated E30 TEST adapter.
// Supply trusted configuration in the private QA deployment. This module has
// no network access, credentials, property mapping or deployment entry point.
const uuid4 = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const idSegment = /^[a-z0-9-]{1,40}$/;
const fail = code => { throw Object.assign(new Error(code), { status: 502 }); };

export function nativeReadGuard({ mode, verifiedDeployment, expectedEndpoint, expectedRevision }) {
  let endpoint;
  try { endpoint = new URL(expectedEndpoint); } catch { fail("deployment-unverified"); }
  if (mode !== "STAGING" || endpoint.protocol !== "https:" || endpoint.username ||
      endpoint.password || endpoint.search || endpoint.hash || endpoint.href !== expectedEndpoint ||
      typeof expectedRevision !== "string" || !expectedRevision ||
      verifiedDeployment?.httpsVerified !== true || verifiedDeployment.endpoint !== expectedEndpoint ||
      verifiedDeployment.revision !== expectedRevision) fail("deployment-unverified");
  if (verifiedDeployment.source !== "synthetic-pms") fail("source-invalid");
  const requests = new Set();
  return Object.freeze({
    // Use redirect: manual and never follow any non-200 response in the caller.
    headers(response) {
      if (response.status !== 200 || response.redirected ||
          !/^application\/json(?:;|$)/i.test(response.headers.get("content-type"))) fail("gateway-unavailable");
      if (response.headers.get("x-hotelcare-revision") !== expectedRevision) fail("revision-invalid");
      if (response.headers.get("x-hotelcare-source") !== "synthetic-pms") fail("source-invalid");
    },
    correlate(requestId) {
      if (typeof requestId !== "string" || !uuid4.test(requestId) || requests.has(requestId)) fail("invalid-contract");
      requests.add(requestId);
    },
    // Keep native snapshots independent from the legacy fixture projection.
    storageKey(slot) {
      if (typeof slot !== "string" || !idSegment.test(slot)) fail("mapping-invalid");
      return `e30:STAGING:synthetic-pms:${slot}`;
    },
  });
}
