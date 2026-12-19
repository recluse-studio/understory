import { expect, it } from "@effect/vitest";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Ref from "effect/Ref";
import * as SubscriptionRef from "effect/SubscriptionRef";
import * as DesktopEnvironment from "./DesktopEnvironment.ts";
import * as DesktopState from "./DesktopState.ts";
import * as ElectronApp from "../electron/ElectronApp.ts";
import * as ElectronShell from "../electron/ElectronShell.ts";
import * as ElectronTheme from "../electron/ElectronTheme.ts";
import * as ElectronWindow from "../electron/ElectronWindow.ts";

import { listen } from "./DesktopStartupRecovery.ts";

it.effect.each([false, true])("handles a startup failure after a successful launch=%s", (started) =>
  Effect.scoped(
    Effect.gen(function* () {
      const ready = yield* Deferred.make<void>();
      const checked = yield* Deferred.make<void>();
      const shown = Promise.withResolvers<void>();
      const closed = Promise.withResolvers<void>();
      const loaded: string[] = [];
      let closeCount = 0;
      const main = {
        isDestroyed: () => false,
        isVisible: () => true,
      } as unknown as Electron.BrowserWindow;
      const mainRef = yield* Ref.make(Option.some(main));
      const recovery = {
        isDestroyed: () => false,
        close: () => {
          closeCount++;
          closed.resolve();
        },
        loadURL: (url: string) => {
          loaded.push(url);
          shown.resolve();
          return Promise.resolve();
        },
        once: () => {},
        webContents: { setWindowOpenHandler: () => {}, on: () => {} },
      } as unknown as Electron.BrowserWindow;
      const state = yield* DesktopState.DesktopState;
      if (started) yield* SubscriptionRef.set(state.primaryBackendStartup, { _tag: "Ready" });
      yield* listen.pipe(
        Effect.provide(
          Layer.mergeAll(
            Layer.succeed(DesktopEnvironment.DesktopEnvironment, {
              appVersion: "0.1.3",
              stateDir: "/task/state",
              logDir: "/task/logs",
              path: { join: (...parts: string[]) => parts.join("/") },
            } as unknown as DesktopEnvironment.DesktopEnvironment["Service"]),
            Layer.succeed(ElectronApp.ElectronApp, {
              on: () => Effect.void,
            } as unknown as ElectronApp.ElectronApp["Service"]),
            Layer.succeed(
              ElectronShell.ElectronShell,
              {} as ElectronShell.ElectronShell["Service"],
            ),
            Layer.succeed(ElectronTheme.ElectronTheme, {
              shouldUseDarkColors: Effect.succeed(false),
            } as ElectronTheme.ElectronTheme["Service"]),
            Layer.succeed(ElectronWindow.ElectronWindow, {
              main: Effect.gen(function* () {
                const startup = yield* SubscriptionRef.get(state.primaryBackendStartup);
                yield* Deferred.succeed(startup._tag === "Ready" ? ready : checked, undefined);
                return yield* Ref.get(mainRef);
              }),
              create: () => Effect.succeed(recovery),
            } as unknown as ElectronWindow.ElectronWindow["Service"]),
          ),
        ),
      );
      if (started) yield* Deferred.await(ready);
      yield* SubscriptionRef.set(state.primaryBackendStartup, {
        _tag: "Failing",
        reason: "Server failed before readiness",
        output: "Failure details",
      });
      if (started) {
        yield* Deferred.await(checked);
        expect(loaded).toEqual([]);
      } else {
        yield* Effect.promise(() => shown.promise);
        const html = decodeURIComponent(loaded[0]!);
        expect(html).toContain("Failure details");
        expect(html).toContain("Copy details");
        expect(html).not.toMatch(/reinstall|releases|Download|Restart to update/i);
        yield* SubscriptionRef.set(state.primaryBackendStartup, { _tag: "Ready" });
        yield* Effect.promise(() => closed.promise);
        expect(closeCount).toBe(1);
      }
    }),
  ).pipe(Effect.provide(DesktopState.layer)),
);
