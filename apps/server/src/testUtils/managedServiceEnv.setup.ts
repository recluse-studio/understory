import { SERVICE_LAUNCHER_CONTEXT_ENV } from "../service/serviceProtocol.ts";

// Agents inside a managed Undrstry service inherit its home and launcher context; CI has neither.
for (const name of [
  "UNDRSTRYCODE_HOME",
  "UNDRSTRY_BOOT_SERVICE_UNIT",
  SERVICE_LAUNCHER_CONTEXT_ENV,
]) {
  delete process.env[name];
}
