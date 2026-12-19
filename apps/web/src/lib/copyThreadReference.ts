import { thrownErrorMessage } from "@undrstrytools/client-runtime/errors";
import type { ThreadReferenceCopyTarget } from "@undrstrytools/client-runtime/thread-reference";
import {
  COMPOSER_CONTEXT_CLIPBOARD_MIME,
  encodeComposerContextFragment,
} from "@undrstrytools/shared/composerContextClipboard";
import { msg } from "@undrstrytools/client-runtime/en";

import { stackedThreadToast, toastManager } from "../components/ui/toast";
import { writeTextToClipboard } from "../hooks/useCopyToClipboard";
import { m } from "../i18n/messages";

export async function copyThreadReference(target: ThreadReferenceCopyTarget): Promise<void> {
  const fragment = encodeComposerContextFragment(target.fragment);
  try {
    await writeTextToClipboard(
      target.value,
      {
        target: target.clipboardTarget,
        unavailableMessage: msg("Clipboard API is unavailable while copying thread."),
        failureMessage: msg("Failed to copy thread to the clipboard."),
      },
      fragment ? { [COMPOSER_CONTEXT_CLIPBOARD_MIME]: fragment } : undefined,
    );
  } catch (error) {
    console.error(error);
    toastManager.add(
      stackedThreadToast({
        type: "error",
        title: target.failureTitle,
        description: thrownErrorMessage(error, m) ?? m(msg("An error occurred.")),
      }),
    );
  }
}
