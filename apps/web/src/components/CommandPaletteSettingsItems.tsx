import { useNavigate } from "@tanstack/react-router";
import { useGT } from "@undrstrytools/client-runtime/en";
import { SettingsIcon } from "lucide-react";

import { ITEM_ICON_CLASS, type CommandPaletteActionItem } from "./CommandPalette.logic";

const NO_SETTINGS_ITEMS: ReadonlyArray<CommandPaletteActionItem> = [];

/**
 * Minimal Woodland settings entries for the command palette.
 */
export function useCommandPaletteSettingsItems(
  searching: boolean,
): ReadonlyArray<CommandPaletteActionItem> {
  const gt = useGT();
  const navigate = useNavigate();
  if (!searching) return NO_SETTINGS_ITEMS;

  const openSettings = async () => {
    await navigate({ to: "/settings" });
  };

  return [
    {
      kind: "action",
      value: "setting:woodland-theme",
      searchTerms: ["theme", "appearance", "light", "dark", "color scheme"],
      title: gt`Theme`,
      description: gt`Settings · Light or Dark`,
      icon: <SettingsIcon className={ITEM_ICON_CLASS} />,
      run: openSettings,
    },
    {
      kind: "action",
      value: "setting:woodland-sound",
      searchTerms: ["sound", "notifications", "alerts", "tone"],
      title: gt`Sound & alerts`,
      description: gt`Settings · Off, one soft tone, or alerts`,
      icon: <SettingsIcon className={ITEM_ICON_CLASS} />,
      run: openSettings,
    },
    {
      kind: "action",
      value: "setting:woodland-commits",
      searchTerms: ["commits", "git", "conventional", "commit message", "source control"],
      title: gt`Commit style`,
      description: gt`Settings · Repo history or Conventional Commits`,
      icon: <SettingsIcon className={ITEM_ICON_CLASS} />,
      run: openSettings,
    },
    {
      kind: "action",
      value: "setting:woodland-github",
      searchTerms: ["github", "git", "sign in", "connect", "token", "source control"],
      title: gt`GitHub`,
      description: gt`Settings · Connect GitHub and check Git`,
      icon: <SettingsIcon className={ITEM_ICON_CLASS} />,
      run: openSettings,
    },
    {
      kind: "action",
      value: "setting:woodland-tools",
      searchTerms: ["tools", "providers", "codex", "claude", "antigravity", "agents"],
      title: gt`Your coding tools`,
      description: gt`Settings · Check or set up coding agents`,
      icon: <SettingsIcon className={ITEM_ICON_CLASS} />,
      run: openSettings,
    },
    {
      kind: "action",
      value: "setting:woodland-guide",
      searchTerms: ["help", "guide", "how it works", "setup", "getting started"],
      title: gt`How it works`,
      description: gt`Guide · Open setup and orientation`,
      icon: <SettingsIcon className={ITEM_ICON_CLASS} />,
      run: async () => {
        await navigate({ to: "/setup" });
      },
    },
  ];
}
