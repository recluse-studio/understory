// Must stay first: installs the globals the shared runtime expects.
import "./platform/globals.ts";
import { Component, type ComponentType, type ReactNode, useEffect, useState } from "react";
import {
  Appearance,
  Application,
  processColor,
  renderRoot,
  ScrollView,
  ScrollViewContent,
  Text,
  useColorScheme,
  ViewController,
  Window,
} from "nitro-ui-renderer";
import { resolveMobileAppearance } from "@undrstrytools/shared/mobileTheme";
import { APPEARANCE_COLORS } from "@undrstrytools/shared/themePalettes";

import { markStartupPhase } from "./platform/startupTrace.ts";

// Pool simulators do not stream app logs back, so startup failures render on screen.
function FailureScreen(props: { readonly error: unknown }) {
  const colors = APPEARANCE_COLORS[useColorScheme()];
  const error = props.error;
  const text =
    error instanceof Error
      ? `${error.name}: ${error.message}\n\n${error.stack ?? ""}`
      : String(error);
  return (
    <ScrollView layout={{ flex: 1 }} style={{ background: colors.canvas }}>
      <ScrollViewContent layout={{ padding: 20, paddingTop: 80, gap: 12 }}>
        <Text fontWeight="bold" color={colors.error}>
          {/* oxlint-disable-next-line undrstrycode/no-untranslated-copy -- renders before the app loads */}
          Undrstry Nitro failed to start
        </Text>
        <Text fontSize={12} color={colors.text}>
          {text}
        </Text>
      </ScrollViewContent>
    </ScrollView>
  );
}

class Boundary extends Component<{ readonly children: ReactNode }, { error: unknown }> {
  override state = { error: undefined as unknown };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  override componentDidCatch(error: unknown, info: { readonly componentStack?: string | null }) {
    void import("./features/settings/crashLog.ts")
      .then(({ recordStartupCrash }) => recordStartupCrash(error, info.componentStack ?? undefined))
      .catch(() => undefined);
  }
  override render() {
    return this.state.error === undefined ? (
      this.props.children
    ) : (
      <FailureScreen error={this.state.error} />
    );
  }
}

type AppLoad = { App: ComponentType; stopPrewarming: () => void } | { error: unknown };

// Start evaluating the app before the first React commit. Keep evaluation failures renderable.
const appLoad = Promise.all([import("./state/environments.ts"), import("./state/registry.ts")])
  .then(
    async ([{ environmentCatalog, environmentShell }, { appAtomRegistry }]): Promise<AppLoad> => {
      const prewarmStops: Array<() => void> = [];
      const prewarmedShells = new Set<string>();
      prewarmStops.push(appAtomRegistry.mount(environmentCatalog.catalogAtom));
      prewarmStops.push(
        appAtomRegistry.subscribe(
          environmentCatalog.catalogValueAtom,
          (catalog) => {
            const entries = [...catalog.entries.values()];
            const enabled = entries.filter((entry) => entry.enabled);
            for (const entry of enabled) {
              const id = entry.target.environmentId;
              if (!prewarmedShells.has(id)) {
                prewarmedShells.add(id);
                prewarmStops.push(appAtomRegistry.mount(environmentShell.stateAtom(id)));
              }
            }
          },
          { immediate: true },
        ),
      );

      const stopPrewarming = () => {
        for (const stop of prewarmStops) stop();
        prewarmStops.length = 0;
      };

      try {
        await import("./platform/intlPolyfills.ts");
        markStartupPhase("App import started");
        const { App } = await import("./App.tsx");
        markStartupPhase("App module evaluated");
        return { App, stopPrewarming };
      } catch (error) {
        stopPrewarming();
        void import("./features/settings/crashLog.ts")
          .then(({ recordStartupCrash }) => recordStartupCrash(error))
          .catch(() => undefined);
        return { error };
      }
    },
  )
  .catch((error: unknown): AppLoad => {
    void import("./features/settings/crashLog.ts")
      .then(({ recordStartupCrash }) => recordStartupCrash(error))
      .catch(() => undefined);
    return { error };
  });

function Root() {
  const [loaded, setLoaded] = useState<AppLoad | null>(null);
  useEffect(() => {
    void appLoad.then(setLoaded);
    return () => {
      void appLoad.then((result) => {
        if ("App" in result) result.stopPrewarming();
      });
    };
  }, []);
  // Blank while the app module loads: the window shows the launch screen's color underneath.
  if (loaded === null) return null;
  if ("error" in loaded) return <FailureScreen error={loaded.error} />;
  return (
    <Boundary>
      <loaded.App />
    </Boundary>
  );
}

// registerApp paints the root white while the app loads. Read the launch style after
// constructing the window so iOS has the saved scene appearance available.
Application.registerRoot((scene) => {
  const controller = new ViewController();
  const window = new Window(scene, controller);
  const mode = resolveMobileAppearance(undefined, () => Appearance.getColorScheme());
  controller.view.setBackgroundColor(processColor(APPEARANCE_COLORS[mode].canvas));
  renderRoot(<Root />, controller);
  return window;
});
