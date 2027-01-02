import { stageHandler } from "./routes.mjs";
import { createE30, qaStore } from "./e30.mjs";

// Call inside the dedicated QA DO with verified server dependencies only.
export function stagingHandler({
  storage,
  verifiedActor,
  origin,
  resolveSecret,
  verifiedDeployment,
}) {
  const url = new URL(origin);
  if (
    url.origin !== origin ||
    url.protocol !== "https:" ||
    url.hostname === "admin.salalananh.com"
  )
    throw new Error("invalid-stage-origin");
  const service = createE30({
    mode: "STAGING",
    store: qaStore(storage),
    resolveSecret,
    verifiedDeployment,
  });
  return stageHandler({ service, verifiedActor, origin });
}
