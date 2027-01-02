// Integration point for the verified Admin Worker, never a public entry point.
import { stagingHandler } from "./e30-stage.mjs";

export const qaNamespace = "SALA_E30_QA_STATE";
const slots = ["aster", "birch"];

// Call only after the existing Admin authentication middleware. The verifier
// must use a TEST Firebase Admin app and check revocation on every request.
export function qaActor({ testAuth, projectId, grants, now = Date.now }) {
  if (
    !/^sala-[a-z0-9-]+-(qa|test)$/.test(projectId) ||
    testAuth?.app?.options?.projectId !== projectId ||
    typeof testAuth.verifyIdToken !== "function" ||
    usesEmulator(testAuth)
  )
    throw new Error("invalid-test-project");
  return async (request) => {
    const match = /^Bearer ([^\s]+)$/.exec(
      request.headers.get("Authorization"),
    );
    if (!match) return null;
    try {
      const claims = await testAuth.verifyIdToken(match[1], true);
      if (
        claims.aud !== projectId ||
        claims.iss !== "https://securetoken.google.com/" + projectId ||
        !claims.uid ||
        claims.uid !== claims.sub ||
        claims.salaE30Admin !== true ||
        !Number.isSafeInteger(claims.exp) ||
        claims.exp * 1000 <= now()
      )
        return null;
      const ids = await grants(claims.uid);
      if (
        !Array.isArray(ids) ||
        !ids.length ||
        ids.some((id) => !slots.includes(id))
      )
        return null;
      return { capabilities: ["pms:owner"], propertyIds: [...new Set(ids)] };
    } catch {
      return null;
    }
  };
}

function usesEmulator(auth) {
  return Boolean(
    auth.emulatorConfig || globalThis.process?.env?.FIREBASE_AUTH_EMULATOR_HOST,
  );
}

// Worker owns the namespace selection. Do not forward headers from an unverified
// client as an actor. The DO receives the original Request and verifies it.
export function qaStub(env) {
  const binding = env[qaNamespace];
  if (env.SALA_REALM !== "E30_TEST" || !binding || "PMS_STATE" in env)
    throw new Error("invalid-qa-binding");
  return binding.getByName("sala-e30-test-v1");
}

export function qaHandler(state, config) {
  return stagingHandler({
    storage: state.storage,
    origin: config.origin,
    verifiedActor: qaActor(config),
    resolveSecret: config.resolveSecret,
    verifiedDeployment: config.verifiedDeployment,
  });
}
