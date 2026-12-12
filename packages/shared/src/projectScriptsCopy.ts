import type { ProjectScript } from "@undrstrytools/contracts";
import { mFallback, msg } from "./en";
import type { M } from "./en";

/** @public */
export function projectScriptMenuLabel(script: ProjectScript, resolve: M = mFallback): string {
  const name = script.name;
  if (script.runOnWorktreeCreate && script.runOnSettle) {
    return resolve(msg`${{ name }} (setup, on settle)`);
  }
  if (script.runOnWorktreeCreate) return resolve(msg`${{ name }} (setup)`);
  if (script.runOnSettle) return resolve(msg`${{ name }} (on settle)`);
  return name;
}
