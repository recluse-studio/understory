import * as Option from "effect/Option";

export type JoinPath = (first: string, ...segments: string[]) => string;

function normalizeConfiguredBaseDir(undrstryHome: Option.Option<string>): Option.Option<string> {
  if (Option.isNone(undrstryHome)) {
    return Option.none();
  }
  const trimmed = undrstryHome.value.trim();
  return trimmed.length > 0 ? Option.some(trimmed) : Option.none();
}

export function resolveDesktopBaseDir(input: {
  readonly homeDirectory: string;
  readonly joinPath: JoinPath;
  readonly undrstryHome: Option.Option<string>;
}): string {
  return Option.getOrElse(normalizeConfiguredBaseDir(input.undrstryHome), () =>
    input.joinPath(input.homeDirectory, ".undrstry"),
  );
}

export function resolveDesktopStateDir(input: {
  readonly baseDir: string;
  readonly isDevelopment: boolean;
  readonly joinPath: JoinPath;
  readonly undrstryHome: Option.Option<string>;
}): string {
  const useDevSubdir =
    input.isDevelopment && Option.isNone(normalizeConfiguredBaseDir(input.undrstryHome));
  return input.joinPath(input.baseDir, useDevSubdir ? "dev" : "userdata");
}
