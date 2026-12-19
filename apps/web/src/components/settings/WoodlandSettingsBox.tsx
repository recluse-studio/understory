import { useNavigate } from "@tanstack/react-router";
import * as Option from "effect/Option";
import { useState, type ReactNode } from "react";
import { settlePromise } from "@undrstrytools/client-runtime/state/runtime";
import { sourceControlClients } from "@undrstrytools/client-runtime/source-control-clients";
import { msg, useGT, useMessages, type Msg } from "@undrstrytools/client-runtime/en";
import type {
  SourceControlDiscoveryResult,
  SourceControlWritingStyleMode,
} from "@undrstrytools/contracts";

import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { useTheme } from "../../hooks/useTheme";
import { useEnvironmentProviders } from "../../state/environments";
import { useEnvironmentQuery } from "../../state/query";
import { EMPTY_SERVER_PROVIDERS } from "../../state/server";
import { sourceControlEnvironment } from "../../state/sourceControl";
import {
  hasDesktopNotifications,
  hasNotificationSound,
  unlockNotificationAudio,
} from "../../threadNotifications";
import { APPEARANCE_OPTIONS, notifyThemeSaveFailure } from "../CommandPaletteThemeItems";
import { AppRouteModalWoodlandClose, AppRouteModalWoodlandConfirm } from "../AppRouteModal";
import { useSettingsRestore } from "./SettingsPanels";
import { useSettingsScope } from "./SettingsScopeContext";
import { SourceControlAppSignInSettings } from "./SourceControlAppSignInSettings";
import { SourceControlTokenSettings } from "./SourceControlTokenSettings";
import { useScopedSettings, useUpdateScopedSettings } from "./useScopedSettings";

const EMPTY_DISCOVERY_RESULT: SourceControlDiscoveryResult = {
  versionControlSystems: [],
  sourceControlProviders: [],
};

const SOUND_CHOICES: ReadonlyArray<{
  readonly mode: "off" | "sound" | "notifications" | "notifications-and-sound";
  readonly label: Msg;
}> = [
  { mode: "off", label: msg("off") },
  { mode: "sound", label: msg("one soft tone") },
  { mode: "notifications", label: msg("alerts") },
  { mode: "notifications-and-sound", label: msg("alerts & tone") },
];

const COMMIT_STYLE_CHOICES: ReadonlyArray<{
  readonly mode: Extract<
    SourceControlWritingStyleMode,
    "repo_conventions" | "conventional_commits"
  >;
  readonly label: Msg;
}> = [
  { mode: "repo_conventions", label: msg("repo history") },
  { mode: "conventional_commits", label: msg("conventional") },
];

function WoodlandLabel({ children }: { readonly children: ReactNode }) {
  return (
    <span className="w-24 shrink-0 pt-2.5 font-mono text-sm leading-5 text-(--poise-mid) sm:w-28">
      {children}
    </span>
  );
}

function WoodlandChip({
  children,
  chosen = false,
  disabled = false,
  onClick,
}: {
  readonly children: ReactNode;
  readonly chosen?: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={chosen}
      onClick={onClick}
      className={
        chosen
          ? "inline-flex min-h-11 items-center rounded-full bg-(--poise-overlay) px-3.5 font-mono text-sm text-(--poise-bone) transition-colors duration-140 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--poise-bone) motion-reduce:transition-none"
          : "inline-flex min-h-11 items-center rounded-full px-3.5 font-mono text-sm text-(--poise-ink) transition-colors duration-140 hover:bg-(--poise-wash) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--poise-bone) disabled:opacity-40 motion-reduce:transition-none"
      }
    >
      {children}
    </button>
  );
}

export function WoodlandSettingsBox({ onRestored }: { readonly onRestored: () => void }) {
  const gt = useGT();
  const m = useMessages();
  const navigate = useNavigate();
  const { appearanceMode, setAppearanceMode } = useTheme();
  const settings = useScopedSettings();
  const updateSettings = useUpdateScopedSettings();
  const { environment } = useSettingsScope();
  const { changedSettingLabels, restoreDefaults } = useSettingsRestore(onRestored);

  const [permissionMessage, setPermissionMessage] = useState<string | null>(null);
  const [requestingNotification, setRequestingNotification] = useState(false);
  const [githubExpanded, setGithubExpanded] = useState(false);

  const environmentId =
    environment?.connection.phase === "connected" ? environment.environmentId : null;
  const providersByEnvironment = useEnvironmentProviders();
  const serverProviders =
    (environment?.serverConfig
      ? providersByEnvironment.get(environment.environmentId)
      : undefined) ?? EMPTY_SERVER_PROVIDERS;

  const discovery = useEnvironmentQuery(
    environmentId === null
      ? null
      : sourceControlEnvironment.discovery({
          environmentId,
          input: {},
        }),
    m,
  );
  const discoveryResult = discovery.data ?? EMPTY_DISCOVERY_RESULT;
  const gitItem = discoveryResult.versionControlSystems.find((item) => item.kind === "git") ?? null;
  const githubItem =
    discoveryResult.sourceControlProviders.find((item) => item.kind === "github") ?? null;
  const githubDefinition = sourceControlClients.find("github");

  useLiveRefresh(
    () => {
      if (!discovery.isPending) discovery.refresh();
    },
    {
      enabled: environmentId !== null,
      key: `woodland-github-discovery:${environmentId}`,
      intervalMs: null,
    },
  );

  const handleNotificationMode = async (
    value: "off" | "sound" | "notifications" | "notifications-and-sound",
  ) => {
    setPermissionMessage(null);
    if (hasNotificationSound(value)) unlockNotificationAudio();
    if (hasDesktopNotifications(value)) {
      if (typeof Notification === "undefined" || !window.isSecureContext) {
        setPermissionMessage(
          gt`Alerts need HTTPS or the desktop app. One soft tone is still available.`,
        );
        return;
      }
      setRequestingNotification(true);
      const permission = await settlePromise(() => Notification.requestPermission());
      setRequestingNotification(false);
      if (permission._tag === "Failure" || permission.value !== "granted") {
        setPermissionMessage(
          gt`Allow notifications in your browser or system settings, or choose one soft tone.`,
        );
        return;
      }
    }
    updateSettings({ notificationMode: value });
  };

  const githubAccount = githubItem ? Option.getOrNull(githubItem.auth.account) : null;
  const githubConnected = githubItem?.auth.status === "authenticated";
  const githubStatusText =
    environmentId === null
      ? gt`connect a machine first`
      : discovery.isPending && discovery.data === null
        ? gt`checking`
        : githubConnected
          ? githubAccount
            ? `@${githubAccount}`
            : gt`connected`
          : gt`not connected`;

  const commitMode =
    settings.sourceControlWritingStyle.mode === "conventional_commits"
      ? "conventional_commits"
      : "repo_conventions";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col text-(--poise-ink) selection:bg-(--poise-bone)/15">
      <div className="absolute top-3 right-3 z-10">
        <AppRouteModalWoodlandClose ariaLabel={gt`Close settings`} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-12 pb-20 sm:px-13.5 sm:pt-11 sm:pb-19">
        <div className="flex flex-col gap-6">
          {/* Theme */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2">
            <WoodlandLabel>{gt`theme`}</WoodlandLabel>
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label={gt`Theme`}>
              {APPEARANCE_OPTIONS.map(({ mode, label }) => (
                <WoodlandChip
                  key={mode}
                  chosen={mode === appearanceMode}
                  onClick={() => {
                    if (!setAppearanceMode(mode)) notifyThemeSaveFailure();
                  }}
                >
                  {m(label).toLowerCase()}
                </WoodlandChip>
              ))}
            </div>
          </div>

          {/* Sound & alerts */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2">
            <WoodlandLabel>{gt`sound`}</WoodlandLabel>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label={gt`Sound and alerts`}
              >
                {SOUND_CHOICES.map(({ mode, label }) => (
                  <WoodlandChip
                    key={mode}
                    chosen={settings.notificationMode === mode}
                    disabled={requestingNotification}
                    onClick={() => void handleNotificationMode(mode)}
                  >
                    {m(label)}
                  </WoodlandChip>
                ))}
              </div>
              {permissionMessage ? (
                <p className="px-3.5 font-mono text-xs text-(--poise-mid)">{permissionMessage}</p>
              ) : null}
            </div>
          </div>

          {/* Commit style */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2">
            <WoodlandLabel>{gt`commits`}</WoodlandLabel>
            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label={gt`Commit message style`}
            >
              {COMMIT_STYLE_CHOICES.map(({ mode, label }) => (
                <WoodlandChip
                  key={mode}
                  chosen={commitMode === mode}
                  onClick={() =>
                    updateSettings({
                      sourceControlWritingStyle: {
                        ...settings.sourceControlWritingStyle,
                        mode,
                      },
                    })
                  }
                >
                  {m(label)}
                </WoodlandChip>
              ))}
            </div>
          </div>

          {/* GitHub & Git */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2">
              <WoodlandLabel>{gt`github`}</WoodlandLabel>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <span
                  className={
                    githubConnected
                      ? "px-3.5 py-2.5 font-mono text-sm text-(--poise-bone)"
                      : "px-3.5 py-2.5 font-mono text-sm text-(--poise-mid)"
                  }
                >
                  {githubStatusText}
                </span>
                {environmentId !== null && githubDefinition?.credentials ? (
                  <WoodlandChip
                    chosen={githubExpanded}
                    onClick={() => setGithubExpanded((open) => !open)}
                  >
                    {githubExpanded ? gt`hide` : githubConnected ? gt`manage` : gt`connect github`}
                  </WoodlandChip>
                ) : null}
                {gitItem ? (
                  <span className="font-mono text-xs text-(--poise-mid)">
                    {gitItem.status === "available" ? gt`git ready` : gt`git missing`}
                  </span>
                ) : null}
              </div>
            </div>

            {githubExpanded && environmentId !== null && githubDefinition?.credentials ? (
              <div className="rounded-3xl bg-(--poise-lift) px-5 py-5 sm:px-6">
                <div className="grid gap-5">
                  {githubDefinition.credentials.appSignIn && githubItem?.appSignIn === true ? (
                    <SourceControlAppSignInSettings
                      key={`woodland-gh-signin-${environmentId}`}
                      environmentId={environmentId}
                      definition={githubDefinition}
                      appSignIn={githubDefinition.credentials.appSignIn}
                      account={githubAccount}
                      onChanged={() => discovery.refresh()}
                    />
                  ) : null}
                  <SourceControlTokenSettings
                    key={`woodland-gh-token-${environmentId}`}
                    environmentId={environmentId}
                    definition={githubDefinition}
                    credentials={githubDefinition.credentials}
                    onSaved={() => discovery.refresh()}
                  />
                </div>
              </div>
            ) : null}
          </div>

          {/* Coding tools */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2">
              <WoodlandLabel>{gt`your tools`}</WoodlandLabel>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {serverProviders.length === 0 ? (
                  <span className="px-3.5 py-2.5 font-mono text-sm text-(--poise-mid)">
                    {environmentId === null ? gt`connect a machine first` : gt`checking`}
                  </span>
                ) : (
                  <div className="flex flex-col gap-1 px-3.5 py-1.5">
                    {serverProviders.map((provider) => {
                      const ready =
                        provider.installed &&
                        provider.status === "ready" &&
                        provider.auth.status !== "unauthenticated";
                      const statusLabel = ready
                        ? (provider.version ?? gt`ready`)
                        : !provider.installed
                          ? gt`not installed`
                          : provider.auth.status === "unauthenticated"
                            ? gt`sign in`
                            : gt`needs setup`;
                      return (
                        <div
                          key={provider.instanceId}
                          className="flex items-baseline justify-between gap-4 py-0.5 font-mono text-sm"
                        >
                          <span className="text-(--poise-ink)">
                            {provider.displayName ?? provider.driver}
                          </span>
                          <span className={ready ? "text-(--poise-bone)" : "text-(--poise-mid)"}>
                            {statusLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-1 pt-1">
                  <WoodlandChip onClick={() => void navigate({ to: "/setup" })}>
                    {gt`set up tools`}
                  </WoodlandChip>
                  <WoodlandChip onClick={() => void navigate({ to: "/setup" })}>
                    {gt`how it works`}
                  </WoodlandChip>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom footer bar: subtle reset on lower-left, Woodland check on lower-right */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between">
        <div className="pointer-events-auto">
          {changedSettingLabels.length > 0 ? (
            <WoodlandChip onClick={() => void restoreDefaults()}>{gt`reset defaults`}</WoodlandChip>
          ) : null}
        </div>
        <div className="pointer-events-auto">
          <AppRouteModalWoodlandConfirm ariaLabel={gt`Done`} />
        </div>
      </div>
    </div>
  );
}
