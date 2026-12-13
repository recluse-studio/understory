// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodeFS from "node:fs";
// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodePath from "node:path";
import { describe, expect, it } from "vite-plus/test";

const ROOT = NodePath.resolve(import.meta.dirname, "../..");

function collectFiles(dir: string, exts: ReadonlyArray<string>, out: string[] = []): string[] {
  if (!NodeFS.existsSync(dir)) return out;
  for (const entry of NodeFS.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
    const full = NodePath.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, exts, out);
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

describe("D11: translations and gt-* i18n runtime are completely retired", () => {
  it("removes all translation JSON catalogs", () => {
    const translationDirs = [
      "apps/web/src/i18n/translations",
      "apps/mobile/src/i18n/translations",
      "apps/mobile-nitro/src/i18n/translations",
      "apps/desktop/src/i18n/translations",
    ];
    const remaining: string[] = [];
    for (const rel of translationDirs) {
      const full = NodePath.join(ROOT, rel);
      if (NodeFS.existsSync(full)) {
        for (const f of collectFiles(full, [".json"])) {
          remaining.push(NodePath.relative(ROOT, f));
        }
      }
    }
    expect(remaining).toEqual([]);
  });

  it("removes all gt-react, gt-i18n, and gt-react-native dependencies from package.json files", () => {
    const manifests = [
      "package.json",
      ...["apps", "packages"].flatMap((dir) => {
        const full = NodePath.join(ROOT, dir);
        if (!NodeFS.existsSync(full)) return [];
        return NodeFS.readdirSync(full, { withFileTypes: true })
          .filter((e) => e.isDirectory())
          .map((e) => NodePath.join(dir, e.name, "package.json"))
          .filter((p) => NodeFS.existsSync(NodePath.join(ROOT, p)));
      }),
    ];
    const offending: string[] = [];
    const gtPackages = new Set([
      "gt-react",
      "gt-i18n",
      "gt-react-native",
      "gt-next",
      "gtx-cli",
      "generaltranslation",
    ]);
    for (const rel of manifests) {
      const pkg = JSON.parse(NodeFS.readFileSync(NodePath.join(ROOT, rel), "utf8")) as Record<
        string,
        Record<string, string> | undefined
      >;
      for (const section of [
        "dependencies",
        "devDependencies",
        "peerDependencies",
        "optionalDependencies",
      ]) {
        const deps = pkg[section];
        if (!deps) continue;
        for (const name of Object.keys(deps)) {
          if (gtPackages.has(name) || name.startsWith("@generaltranslation/")) {
            offending.push(`${rel}:${section}:${name}`);
          }
        }
      }
    }
    expect(offending).toEqual([]);
  });

  it("removes all imports from gt-react, gt-i18n, and gt-react-native across apps/", () => {
    const files = collectFiles(NodePath.join(ROOT, "apps"), [".ts", ".tsx", ".js", ".jsx", ".mjs"]);
    const importRe = /from\s+["'](?:gt-react|gt-i18n|gt-react-native)(?:\/[^"']*)?["']/;
    const offending = files
      .filter((f) => importRe.test(NodeFS.readFileSync(f, "utf8")))
      .map((f) => NodePath.relative(ROOT, f));
    expect(offending).toEqual([]);
  });
});
