import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it, live } from "@effect/vitest";
import * as HostProcess from "@undrstrytools/shared/HostProcess";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Cause from "effect/Cause";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Queue from "effect/Queue";
import * as Terminal from "effect/Terminal";
import { FetchHttpClient } from "effect/http";

import {
  buildOnBlacksmith,
  canConfirmGitHubWorkflow,
  NativeClientError,
  nativeBuildMode,
  resolveArtifact,
} from "./mobile-native-client.ts";

const fingerprint = "b".repeat(40);
// No PATH and no shared cache: a build or Blacksmith dispatch that slips through fails fast.
const isolatedHome = (environment: Record<string, string> = {}, marker = false) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const home = yield* fs.makeTempDirectoryScoped({ prefix: "native-client-home-" });
    if (marker) {
      yield* fs.makeDirectory(path.join(home, ".config/undrstry-task-cache"), { recursive: true });
      yield* fs.writeFileString(path.join(home, ".config/undrstry-task-cache/remote-only"), "");
    }
    const env = { HOME: home, PATH: "", UNDRSTRY_NATIVE_CLIENT_CACHE: "off", ...environment };
    return { fs, path, home, env };
  });

it.layer(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer, FetchHttpClient.layer))(
  "remote-only builds",
  (it) => {
    it.effect("the marker wins over UNDRSTRY_NATIVE_CLIENT_BUILD=local", () =>
      Effect.gen(function* () {
        const mode = (environment: Record<string, string>, marker: boolean) =>
          isolatedHome(environment, marker).pipe(
            Effect.flatMap(({ home, env }) =>
              nativeBuildMode(home).pipe(Effect.provideService(HostProcess.Environment, env)),
            ),
            Effect.map((result) => result.mode),
          );
        assert.strictEqual(yield* mode({ UNDRSTRY_NATIVE_CLIENT_BUILD: "local" }, true), "remote");
        assert.strictEqual(
          yield* mode({ UNDRSTRY_NATIVE_CLIENT_BUILD: "remote" }, false),
          "remote",
        );
        assert.strictEqual(yield* mode({ UNDRSTRY_NATIVE_CLIENT_BUILD: "local" }, false), "local");
        assert.strictEqual(yield* mode({}, false), "default");
      }),
    );

    it.effect("keeps local builds off if the marker cannot be checked", () =>
      Effect.gen(function* () {
        const { home, env, fs, path } = yield* isolatedHome({
          UNDRSTRY_NATIVE_CLIENT_BUILD: "local",
        });
        yield* fs.writeFileString(path.join(home, ".config"), "not a directory");
        const result = yield* nativeBuildMode(home).pipe(
          Effect.provideService(HostProcess.Environment, env),
        );
        assert.strictEqual(result.mode, "remote");
      }),
    );

    it.effect("fails with next steps instead of building after a miss", () =>
      Effect.gen(function* () {
        const { env, home } = yield* isolatedHome({ UNDRSTRY_NATIVE_CLIENT_BUILD: "local" }, true);
        const error = yield* resolveArtifact(home, "android", "arm64-v8a", fingerprint).pipe(
          Effect.provideService(HostProcess.Environment, env),
          Effect.flip,
        );
        assert.instanceOf(error, NativeClientError);
        assert.include(
          error.message,
          "never builds one (~/.config/undrstry-task-cache/remote-only",
        );
        assert.include(error.message, "bash infra/task-cache/install.sh");
        assert.include(error.message, "vp run mobile:install android --prepare --abi arm64-v8a");
      }),
    );

    it.effect("still uses a client that is already cached here", () =>
      Effect.gen(function* () {
        const { fs, path, env, home } = yield* isolatedHome({
          UNDRSTRY_NATIVE_CLIENT_BUILD: "remote",
        });
        const directory = path.join(
          home,
          ".cache/undrstrycode/native-clients/artifacts/android/development-x86_64",
          fingerprint,
        );
        yield* fs.makeDirectory(directory, { recursive: true });
        yield* fs.writeFileString(path.join(directory, "app-debug.apk"), "apk");
        const artifact = yield* resolveArtifact(home, "android", "x86_64", fingerprint).pipe(
          Effect.provideService(HostProcess.Environment, env),
        );
        assert.strictEqual(artifact.source, "local");
      }),
    );
  },
);

// GitHub Actions confirmation gate. A fake gh records every call and never reaches GitHub.
const fakeGhHome = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const { home, env } = yield* isolatedHome();
  const bin = path.join(home, "bin");
  yield* fs.makeDirectory(bin, { recursive: true });
  const log = path.join(home, "gh-calls.log");
  // Answers the read-only calls buildOnBlacksmith makes; any "workflow run" is only recorded.
  yield* fs.writeFileString(
    path.join(bin, "gh"),
    [
      "#!/bin/sh",
      `echo "$@" >> "${log}"`,
      'if [ "$1" = "api" ]; then echo "$2" | sed "s|.*/||"; exit 0; fi',
      'if [ "$1" = "run" ]; then',
      `  if grep -q "^workflow run" "${log}"; then`,
      `    echo '[{"displayTitle":"Dev client android x86_64 ${fingerprint}","status":"completed","conclusion":"failure","createdAt":"'"$(date -u +%Y-%m-%dT%H:%M:%SZ)"'"}]'`,
      '  else echo "[]"; fi',
      "  exit 0",
      "fi",
      "exit 0",
      "",
    ].join("\n"),
  );
  yield* fs.chmod(path.join(bin, "gh"), 0o755);
  // A stand-in git, so the fake PATH never needs the real one.
  yield* fs.writeFileString(
    path.join(bin, "git"),
    "#!/bin/sh\necho aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n",
  );
  yield* fs.chmod(path.join(bin, "git"), 0o755);
  return {
    fs,
    path,
    home,
    log,
    env: {
      ...env,
      PATH: `${bin}:/usr/bin:/bin`,
      TERM: "xterm-256color",
      UNDRSTRY_NATIVE_CLIENT_REPOSITORY: "example/repo",
    },
  };
});

const ghCalls = (log: string) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    if (!(yield* fs.exists(log))) return [];
    return (yield* fs.readFileString(log)).trim().split("\n").filter(Boolean);
  });

const asTerminal = Effect.acquireRelease(
  Effect.sync(() =>
    [process.stdin, process.stdout].map((stream) => {
      const descriptor = Object.getOwnPropertyDescriptor(stream, "isTTY");
      Object.defineProperty(stream, "isTTY", { configurable: true, value: true });
      return { stream, descriptor };
    }),
  ),
  (saved) =>
    Effect.sync(() => {
      for (const { stream, descriptor } of saved) {
        if (descriptor === undefined) Reflect.deleteProperty(stream, "isTTY");
        else Object.defineProperty(stream, "isTTY", descriptor);
      }
    }),
);

const answering = (text: string) =>
  Terminal.make({
    columns: Effect.succeed(80),
    rows: Effect.succeed(24),
    size: Queue.unbounded<Terminal.Size, Cause.Done>(),
    readInput: Effect.gen(function* () {
      const input = yield* Queue.unbounded<Terminal.UserInput, Cause.Done>();
      yield* Queue.offer(input, {
        input: Option.some(text),
        key: { name: text === "" ? "return" : text, ctrl: false, meta: false, shift: false },
      });
      return input;
    }),
    readLine: Effect.succeed(text),
    display: () => Effect.void,
  });

const remote = {
  url: "http://127.0.0.1:9/native-clients",
  telemetry: "http://127.0.0.1:9/t",
  name: "n",
  token: "t",
};

it.layer(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer, FetchHttpClient.layer))(
  "GitHub Actions confirmation",
  (it) => {
    it("only a terminal outside automated builds may ask to start a workflow", () => {
      const tty = { stdin: true, stdout: true };
      assert.strictEqual(canConfirmGitHubWorkflow({}, tty), true);
      assert.strictEqual(canConfirmGitHubWorkflow({}, { stdin: false, stdout: true }), false);
      assert.strictEqual(canConfirmGitHubWorkflow({}, { stdin: true, stdout: false }), false);
      assert.strictEqual(canConfirmGitHubWorkflow({ CI: "true" }, tty), false);
      assert.strictEqual(canConfirmGitHubWorkflow({ GITHUB_ACTIONS: "true" }, tty), false);
      assert.strictEqual(canConfirmGitHubWorkflow({ EAS_BUILD: "true" }, tty), false);
      assert.strictEqual(canConfirmGitHubWorkflow({ TERM: "dumb" }, tty), false);
    });

    it.effect("non-interactive runs never dispatch, even with gh available", () =>
      Effect.gen(function* () {
        const { home, log, env, path } = yield* fakeGhHome;
        for (const extra of [
          {},
          { CI: "true" },
          { EAS_BUILD: "true" },
          { GITHUB_ACTIONS: "true" },
        ]) {
          const built = yield* buildOnBlacksmith(
            remote,
            "android",
            "x86_64",
            fingerprint,
            "key",
            path.join(home, "artifact"),
            "default",
          ).pipe(Effect.provideService(HostProcess.Environment, { ...env, ...extra }));
          assert.strictEqual(built, false);
        }
        // Interactive terminal, but CI/EAS: still never asks and never dispatches.
        yield* asTerminal;
        for (const extra of [{ CI: "true" }, { EAS_BUILD: "true" }]) {
          const built = yield* buildOnBlacksmith(
            remote,
            "android",
            "x86_64",
            fingerprint,
            "key",
            path.join(home, "artifact"),
            "default",
          ).pipe(Effect.provideService(HostProcess.Environment, { ...env, ...extra }));
          assert.strictEqual(built, false);
        }
        assert.deepStrictEqual(yield* ghCalls(log), []);
      }).pipe(Effect.scoped),
    );
  },
);

const interactive = (answer: string) =>
  Effect.gen(function* () {
    const { home, log, env, path } = yield* fakeGhHome;
    yield* asTerminal;
    const built = yield* buildOnBlacksmith(
      remote,
      "android",
      "x86_64",
      fingerprint,
      "key",
      path.join(home, "artifact"),
      "default",
    ).pipe(
      Effect.provideService(HostProcess.Environment, env),
      Effect.provideService(Terminal.Terminal, answering(answer)),
    );
    return { built, calls: yield* ghCalls(log) };
  }).pipe(Effect.scoped);

live('interactive + "no" does not dispatch', () =>
  Effect.gen(function* () {
    const { built, calls } = yield* interactive("n");
    assert.strictEqual(built, false);
    assert.isFalse(calls.some((call) => call.startsWith("workflow run")));
    assert.isTrue(calls.some((call) => call.startsWith("run list")));
  }).pipe(
    Effect.provide(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer, FetchHttpClient.layer)),
  ),
);

live("interactive + Enter (default No) does not dispatch", () =>
  Effect.gen(function* () {
    const { built, calls } = yield* interactive("");
    assert.strictEqual(built, false);
    assert.isFalse(calls.some((call) => call.startsWith("workflow run")));
  }).pipe(
    Effect.provide(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer, FetchHttpClient.layer)),
  ),
);

live('interactive + "yes" dispatches once', () =>
  Effect.gen(function* () {
    const { calls } = yield* interactive("y");
    assert.strictEqual(calls.filter((call) => call.startsWith("workflow run")).length, 1);
  }).pipe(
    Effect.provide(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer, FetchHttpClient.layer)),
  ),
);
