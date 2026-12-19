import { htmlRenderTheme } from "@undrstrytools/shared/htmlRender";
import { useAtomMount } from "@effect/atom-react";
import type { ScopedThreadRef } from "@undrstrytools/contracts";
import { APPEARANCE_COLORS } from "@undrstrytools/shared/themePalettes";

import { useServerConfigs } from "../state/entities";
import { previewEnvironment } from "../state/preview";
import { useTheme } from "./useTheme";

export function useHtmlRenderTheme() {
  const { resolvedTheme } = useTheme();
  return htmlRenderTheme(APPEARANCE_COLORS[resolvedTheme], resolvedTheme);
}

export function useThreadHtmlPreviewTheme(threadRef: ScopedThreadRef) {
  const theme = useHtmlRenderTheme();
  const config = useServerConfigs().get(threadRef.environmentId);
  useAtomMount(
    previewEnvironment.htmlPreviewTheme(
      config?.environment.capabilities.htmlPreviewTheme === true ? threadRef : null,
      theme,
    ),
  );
}
